-- Incremental Migration 0005: Schema & Table Privileges for Supabase Roles
-- Ensures anon, authenticated, and service_role have base SQL privileges,
-- while Row Level Security (RLS) enforces row-level access control.

grant usage on schema public to anon, authenticated, service_role;

-- Service role: full access for trusted server workflows
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;

-- Public storefront read access (filtered by RLS)
grant select on
  public.categories,
  public.products,
  public.puja_packages,
  public.package_items,
  public.inventory,
  public.coupons,
  public.settings
to anon, authenticated;

-- Authenticated user & admin operations (enforced by RLS)
grant select, insert, update, delete on
  public.profiles,
  public.addresses,
  public.carts,
  public.cart_items,
  public.orders,
  public.order_items,
  public.payments
to authenticated;

-- Admin-managed catalog, packages, inventory & config (enforced by RLS is_admin())
grant select, insert, update, delete on
  public.categories,
  public.products,
  public.puja_packages,
  public.package_items,
  public.inventory,
  public.inventory_movements,
  public.coupons,
  public.settings
to authenticated;

grant usage on all sequences in schema public to authenticated;
