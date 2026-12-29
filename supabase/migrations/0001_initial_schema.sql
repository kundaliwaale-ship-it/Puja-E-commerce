-- Initial PostgreSQL schema for Puja Products E-Commerce & Inventory Management
-- Enforces Row Level Security (RLS) across all domain tables.

create extension if not exists "pgcrypto";

-- 1. Profiles (extends auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  full_name text,
  phone text,
  role text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Helper to check admin role from profiles (defined after profiles table exists)
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

-- 2. Catalog Categories
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Individual Products (Puja Samagri)
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.categories (id) on delete set null,
  sku text not null unique,
  name text not null,
  slug text not null unique,
  description text,
  unit_label text not null default '1 unit',
  price_paise integer not null check (price_paise >= 0),
  image_url text,
  is_active boolean not null default true,
  is_sold_individually boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. Puja Packages
create table if not exists public.puja_packages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  puja_type text not null,
  subtitle text,
  description text,
  price_paise integer not null check (price_paise >= 0),
  image_url text,
  is_active boolean not null default true,
  is_featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 5. Package Composition (Many-to-Many: products can belong to multiple packages)
create table if not exists public.package_items (
  id uuid primary key default gen_random_uuid(),
  package_id uuid not null references public.puja_packages (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete restrict,
  quantity integer not null default 1 check (quantity > 0),
  is_optional boolean not null default false,
  sort_order integer not null default 0,
  notes text,
  created_at timestamptz not null default now(),
  unique (package_id, product_id)
);

-- 6. Inventory (one row per individual product; package availability derives from component stock)
create table if not exists public.inventory (
  product_id uuid primary key references public.products (id) on delete cascade,
  quantity_on_hand integer not null default 0 check (quantity_on_hand >= 0),
  quantity_reserved integer not null default 0 check (quantity_reserved >= 0),
  low_stock_threshold integer not null default 5 check (low_stock_threshold >= 0),
  updated_at timestamptz not null default now()
);

create table if not exists public.inventory_movements (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  delta integer not null,
  reason text not null check (
    reason in (
      'initial_stock',
      'restock',
      'order_reservation',
      'order_release',
      'order_fulfillment',
      'manual_adjustment'
    )
  ),
  reference_id uuid,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

-- 7. Carts & Cart Items
create table if not exists public.carts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete cascade,
  session_token text unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (user_id is not null or session_token is not null)
);

create table if not exists public.cart_items (
  id uuid primary key default gen_random_uuid(),
  cart_id uuid not null references public.carts (id) on delete cascade,
  item_type text not null check (item_type in ('package', 'product')),
  package_id uuid references public.puja_packages (id) on delete cascade,
  product_id uuid references public.products (id) on delete cascade,
  quantity integer not null default 1 check (quantity > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (
    (item_type = 'package' and package_id is not null and product_id is null) or
    (item_type = 'product' and product_id is not null and package_id is null)
  )
);

-- 8. Orders & Order Items
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  user_id uuid references auth.users (id) on delete set null,
  status text not null default 'pending' check (
    status in ('pending', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled')
  ),
  currency text not null default 'INR',
  subtotal_paise integer not null check (subtotal_paise >= 0),
  shipping_paise integer not null default 0 check (shipping_paise >= 0),
  discount_paise integer not null default 0 check (discount_paise >= 0),
  total_paise integer not null check (total_paise >= 0),
  shipping_address jsonb not null default '{}'::jsonb,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  item_type text not null check (item_type in ('package', 'product')),
  package_id uuid references public.puja_packages (id) on delete set null,
  product_id uuid references public.products (id) on delete set null,
  title_snapshot text not null,
  unit_price_paise integer not null check (unit_price_paise >= 0),
  quantity integer not null check (quantity > 0),
  line_total_paise integer not null check (line_total_paise >= 0),
  created_at timestamptz not null default now()
);

-- 9. Payments (Razorpay-ready)
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  provider text not null default 'razorpay' check (provider in ('razorpay')),
  provider_order_id text,
  provider_payment_id text,
  provider_signature text,
  amount_paise integer not null check (amount_paise >= 0),
  currency text not null default 'INR',
  status text not null default 'pending' check (
    status in ('pending', 'authorized', 'captured', 'failed', 'refunded')
  ),
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Indexes
create index if not exists idx_products_category on public.products (category_id);
create index if not exists idx_package_items_package on public.package_items (package_id);
create index if not exists idx_package_items_product on public.package_items (product_id);
create index if not exists idx_cart_items_cart on public.cart_items (cart_id);
create index if not exists idx_orders_user on public.orders (user_id);
create index if not exists idx_order_items_order on public.order_items (order_id);
create index if not exists idx_payments_order on public.payments (order_id);
create index if not exists idx_payments_provider_order on public.payments (provider_order_id);

-- Enable Row Level Security
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.puja_packages enable row level security;
alter table public.package_items enable row level security;
alter table public.inventory enable row level security;
alter table public.inventory_movements enable row level security;
alter table public.carts enable row level security;
alter table public.cart_items enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.payments enable row level security;

-- RLS Policies
-- Profiles
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id or public.is_admin());

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Public Storefront Read Access for active catalog & packages
create policy "Public can read active categories"
  on public.categories for select
  using (is_active = true or public.is_admin());

create policy "Public can read active products"
  on public.products for select
  using (is_active = true or public.is_admin());

create policy "Public can read active packages"
  on public.puja_packages for select
  using (is_active = true or public.is_admin());

create policy "Public can read package items"
  on public.package_items for select
  using (true);

create policy "Public can read inventory availability"
  on public.inventory for select
  using (true);

-- Admin Write Access for catalog, packages, and inventory
create policy "Admins manage categories"
  on public.categories for all
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admins manage products"
  on public.products for all
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admins manage puja packages"
  on public.puja_packages for all
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admins manage package items"
  on public.package_items for all
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admins manage inventory"
  on public.inventory for all
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admins manage inventory movements"
  on public.inventory_movements for all
  using (public.is_admin())
  with check (public.is_admin());

-- Carts: authenticated user owns their cart
create policy "Users manage own carts"
  on public.carts for all
  using (auth.uid() = user_id or public.is_admin())
  with check (auth.uid() = user_id or public.is_admin());

create policy "Users manage own cart items"
  on public.cart_items for all
  using (
    exists (
      select 1 from public.carts c
      where c.id = cart_id
        and (c.user_id = auth.uid() or public.is_admin())
    )
  )
  with check (
    exists (
      select 1 from public.carts c
      where c.id = cart_id
        and (c.user_id = auth.uid() or public.is_admin())
    )
  );

-- Orders & Order Items
create policy "Users read own orders"
  on public.orders for select
  using (auth.uid() = user_id or public.is_admin());

create policy "Users create own orders"
  on public.orders for insert
  with check (auth.uid() = user_id or public.is_admin());

create policy "Admins update orders"
  on public.orders for update
  using (public.is_admin())
  with check (public.is_admin());

create policy "Users read own order items"
  on public.order_items for select
  using (
    exists (
      select 1 from public.orders o
      where o.id = order_id
        and (o.user_id = auth.uid() or public.is_admin())
    )
  );

-- Payments: read own order payments; writes handled by server service role or admin
create policy "Users read own payments"
  on public.payments for select
  using (
    exists (
      select 1 from public.orders o
      where o.id = order_id
        and (o.user_id = auth.uid() or public.is_admin())
    )
  );

create policy "Admins manage payments"
  on public.payments for all
  using (public.is_admin())
  with check (public.is_admin());
