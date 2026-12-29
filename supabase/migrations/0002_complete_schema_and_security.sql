-- Incremental Migration 0002: Complete Schema, Missing Entities, Constraints & Security Hardening
-- Safe to run after 0001_initial_schema.sql.

-- ============================================================================
-- 1. Shared Trigger Functions
-- ============================================================================

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Auto-create profile on Supabase Auth signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    'customer'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Prevent non-admin users from escalating their own role
create or replace function public.prevent_profile_role_escalation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role is distinct from old.role then
    if auth.uid() is not null and not public.is_admin() then
      raise exception 'Unauthorized: cannot modify profile role';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_profiles_prevent_role_escalation on public.profiles;
create trigger trg_profiles_prevent_role_escalation
  before update on public.profiles
  for each row execute function public.prevent_profile_role_escalation();

-- ============================================================================
-- 2. Missing Tables: addresses, coupons, settings
-- ============================================================================

-- Customer Saved Addresses
create table if not exists public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  label text not null default 'Home',
  recipient_name text not null,
  phone text not null,
  line1 text not null,
  line2 text,
  landmark text,
  city text not null,
  state text not null,
  postal_code text not null,
  country text not null default 'India',
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_addresses_user on public.addresses (user_id);
create unique index if not exists idx_addresses_one_default_per_user
  on public.addresses (user_id)
  where is_default = true;

-- Coupons
create table if not exists public.coupons (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  description text,
  discount_type text not null check (discount_type in ('percentage', 'fixed_paise')),
  discount_value integer not null check (discount_value > 0),
  min_order_paise integer not null default 0 check (min_order_paise >= 0),
  max_discount_paise integer check (max_discount_paise is null or max_discount_paise >= 0),
  usage_limit integer check (usage_limit is null or usage_limit > 0),
  used_count integer not null default 0 check (used_count >= 0),
  starts_at timestamptz,
  expires_at timestamptz,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (
    discount_type <> 'percentage' or (discount_value >= 1 and discount_value <= 100)
  )
);

-- Store Settings
create table if not exists public.settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  description text,
  is_public boolean not null default false,
  updated_at timestamptz not null default now()
);

-- ============================================================================
-- 3. Complete Existing Tables (Missing Columns & Constraints)
-- ============================================================================

-- Categories: add image_url for storage bucket integration
alter table public.categories
  add column if not exists image_url text;

-- Products: structured measurement units + auto-inventory trigger
alter table public.products
  add column if not exists unit_quantity numeric(10, 3) not null default 1 check (unit_quantity > 0),
  add column if not exists measurement_unit text not null default 'unit';

create or replace function public.create_inventory_for_product()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.inventory (product_id, quantity_on_hand, quantity_reserved, low_stock_threshold)
  values (new.id, 0, 0, 5)
  on conflict (product_id) do nothing;
  return new;
end;
$$;

drop trigger if exists trg_products_create_inventory on public.products;
create trigger trg_products_create_inventory
  after insert on public.products
  for each row execute function public.create_inventory_for_product();

-- Backfill inventory rows for any existing products without one
insert into public.inventory (product_id, quantity_on_hand, quantity_reserved, low_stock_threshold)
select p.id, 0, 0, 5
from public.products p
where not exists (
  select 1 from public.inventory i where i.product_id = p.id
);

-- Package Items: support measurement unit metadata per package line
alter table public.package_items
  add column if not exists measurement_unit text not null default 'unit';

-- Inventory: prevent reserved stock from exceeding on-hand stock
do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'chk_inventory_reserved_lte_on_hand'
  ) then
    alter table public.inventory
      add constraint chk_inventory_reserved_lte_on_hand
      check (quantity_reserved <= quantity_on_hand);
  end if;
end $$;

-- Inventory Movements: idempotency key and post-movement balance snapshots
alter table public.inventory_movements
  add column if not exists idempotency_key text,
  add column if not exists balance_after integer,
  add column if not exists reserved_after integer;

create unique index if not exists idx_inventory_movements_idempotency
  on public.inventory_movements (idempotency_key)
  where idempotency_key is not null;

create index if not exists idx_inventory_movements_product_created
  on public.inventory_movements (product_id, created_at desc);

-- Carts: status & expiry
alter table public.carts
  add column if not exists status text not null default 'active'
    check (status in ('active', 'converted', 'abandoned')),
  add column if not exists expires_at timestamptz;

-- Cart Items: parent_cart_item_id for extra individual products attached to a package
alter table public.cart_items
  add column if not exists parent_cart_item_id uuid references public.cart_items (id) on delete cascade;

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'chk_cart_items_parent_only_for_product'
  ) then
    alter table public.cart_items
      add constraint chk_cart_items_parent_only_for_product
      check (parent_cart_item_id is null or item_type = 'product');
  end if;
end $$;

create index if not exists idx_cart_items_parent on public.cart_items (parent_cart_item_id);

-- Orders: coupon & inventory reservation state tracking
alter table public.orders
  add column if not exists coupon_id uuid references public.coupons (id) on delete set null,
  add column if not exists coupon_code text,
  add column if not exists inventory_state text not null default 'none'
    check (inventory_state in ('none', 'reserved', 'deducted', 'released')),
  add column if not exists reservation_expires_at timestamptz;

-- Order Items: historical snapshots & parent package link
alter table public.order_items
  add column if not exists parent_order_item_id uuid references public.order_items (id) on delete set null,
  add column if not exists sku_snapshot text,
  add column if not exists unit_label_snapshot text,
  add column if not exists package_contents_snapshot jsonb;

-- Payments: uniqueness on Razorpay IDs + timestamps
alter table public.payments
  add column if not exists captured_at timestamptz,
  add column if not exists failed_reason text;

create unique index if not exists idx_payments_provider_order_unique
  on public.payments (provider_order_id)
  where provider_order_id is not null;

create unique index if not exists idx_payments_provider_payment_unique
  on public.payments (provider_payment_id)
  where provider_payment_id is not null;

-- ============================================================================
-- 4. Updated_at Triggers
-- ============================================================================

do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'profiles',
    'addresses',
    'categories',
    'products',
    'puja_packages',
    'inventory',
    'carts',
    'cart_items',
    'orders',
    'payments',
    'coupons',
    'settings'
  ]
  loop
    execute format('drop trigger if exists trg_%I_updated_at on public.%I;', tbl, tbl);
    execute format(
      'create trigger trg_%I_updated_at before update on public.%I for each row execute function public.set_updated_at();',
      tbl,
      tbl
    );
  end loop;
end $$;

-- ============================================================================
-- 5. Row Level Security Hardening & New Table Policies
-- ============================================================================

alter table public.addresses enable row level security;
alter table public.coupons enable row level security;
alter table public.settings enable row level security;

-- Harden profiles update policy: prevent role modification via RLS check as well
drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (
    auth.uid() = id
    and role = (select p.role from public.profiles p where p.id = auth.uid())
  );

-- Addresses: users manage own addresses; admins can read all
drop policy if exists "Users manage own addresses" on public.addresses;
create policy "Users manage own addresses"
  on public.addresses for all
  using (auth.uid() = user_id or public.is_admin())
  with check (auth.uid() = user_id or public.is_admin());

-- Coupons: public/authenticated can read active valid coupons; admins manage all
drop policy if exists "Public can read active coupons" on public.coupons;
create policy "Public can read active coupons"
  on public.coupons for select
  using (
    (is_active = true and (expires_at is null or expires_at > now()))
    or public.is_admin()
  );

drop policy if exists "Admins manage coupons" on public.coupons;
create policy "Admins manage coupons"
  on public.coupons for all
  using (public.is_admin())
  with check (public.is_admin());

-- Settings: public reads public settings; admins manage all
drop policy if exists "Public can read public settings" on public.settings;
create policy "Public can read public settings"
  on public.settings for select
  using (is_public = true or public.is_admin());

drop policy if exists "Admins manage settings" on public.settings;
create policy "Admins manage settings"
  on public.settings for all
  using (public.is_admin())
  with check (public.is_admin());

-- Order items: allow users to insert items only for their own pending orders (or admin)
drop policy if exists "Users create own order items" on public.order_items;
create policy "Users create own order items"
  on public.order_items for insert
  with check (
    exists (
      select 1 from public.orders o
      where o.id = order_id
        and (
          (o.user_id = auth.uid() and o.status = 'pending')
          or public.is_admin()
        )
    )
  );
