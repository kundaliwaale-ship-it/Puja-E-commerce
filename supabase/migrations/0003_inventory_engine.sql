-- Incremental Migration 0003: Transactional Inventory Engine
-- Implements package availability, multi-package/product consumption calculation,
-- row-level locking, idempotent reservation, release, and payment confirmation deduction.

-- ============================================================================
-- 1. Package Availability Calculation
-- ============================================================================

create or replace function public.get_package_availability(p_package_id uuid)
returns integer
language sql
stable
security definer
set search_path = public
as $$
  with required_components as (
    select
      pi.product_id,
      pi.quantity as required_per_pkg,
      greatest(0, coalesce(i.quantity_on_hand, 0) - coalesce(i.quantity_reserved, 0)) as available_qty,
      p.is_active as product_active
    from public.package_items pi
    join public.products p on p.id = pi.product_id
    left join public.inventory i on i.product_id = pi.product_id
    where pi.package_id = p_package_id
      and pi.is_optional = false
  )
  select
    case
      when not exists (
        select 1 from public.puja_packages pkg
        where pkg.id = p_package_id and pkg.is_active = true
      ) then 0
      when not exists (select 1 from required_components) then 0
      when exists (select 1 from required_components where product_active = false) then 0
      else coalesce((select min(available_qty / required_per_pkg) from required_components), 0)
    end;
$$;

-- ============================================================================
-- 2. Consumption Calculation Across Multiple Packages + Extra Products
-- ============================================================================

create or replace function public.calculate_cart_product_requirements(p_cart_id uuid)
returns table (product_id uuid, required_qty integer)
language sql
stable
security definer
set search_path = public
as $$
  with direct_products as (
    select
      ci.product_id,
      sum(ci.quantity)::integer as qty
    from public.cart_items ci
    where ci.cart_id = p_cart_id
      and ci.item_type = 'product'
      and ci.product_id is not null
    group by ci.product_id
  ),
  package_products as (
    select
      pi.product_id,
      sum(ci.quantity * pi.quantity)::integer as qty
    from public.cart_items ci
    join public.package_items pi on pi.package_id = ci.package_id
    where ci.cart_id = p_cart_id
      and ci.item_type = 'package'
      and ci.package_id is not null
      and pi.is_optional = false
    group by pi.product_id
  ),
  combined as (
    select product_id, qty from direct_products
    union all
    select product_id, qty from package_products
  )
  select
    c.product_id,
    sum(c.qty)::integer as required_qty
  from combined c
  group by c.product_id
  order by c.product_id;
$$;

create or replace function public.calculate_order_product_requirements(p_order_id uuid)
returns table (product_id uuid, required_qty integer)
language sql
stable
security definer
set search_path = public
as $$
  with direct_products as (
    select
      oi.product_id,
      sum(oi.quantity)::integer as qty
    from public.order_items oi
    where oi.order_id = p_order_id
      and oi.item_type = 'product'
      and oi.product_id is not null
    group by oi.product_id
  ),
  package_products as (
    select
      pi.product_id,
      sum(oi.quantity * pi.quantity)::integer as qty
    from public.order_items oi
    join public.package_items pi on pi.package_id = oi.package_id
    where oi.order_id = p_order_id
      and oi.item_type = 'package'
      and oi.package_id is not null
      and pi.is_optional = false
    group by pi.product_id
  ),
  combined as (
    select product_id, qty from direct_products
    union all
    select product_id, qty from package_products
  )
  select
    c.product_id,
    sum(c.qty)::integer as required_qty
  from combined c
  group by c.product_id
  order by c.product_id;
$$;

-- ============================================================================
-- 3. Idempotent Stock Reservation (Checkout)
-- ============================================================================

create or replace function public.reserve_order_inventory(
  p_order_id uuid,
  p_actor_id uuid default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.orders%rowtype;
  v_req record;
  v_inv public.inventory%rowtype;
  v_available integer;
  v_idem_key text;
begin
  select * into v_order
  from public.orders
  where id = p_order_id
  for update;

  if not found then
    raise exception 'Order % not found', p_order_id;
  end if;

  -- Idempotency check
  if v_order.inventory_state in ('reserved', 'deducted') then
    return jsonb_build_object(
      'status', 'already_reserved',
      'order_id', p_order_id,
      'inventory_state', v_order.inventory_state
    );
  end if;

  -- Lock inventory rows in deterministic product_id order to prevent deadlocks
  for v_req in
    select req.product_id, req.required_qty
    from public.calculate_order_product_requirements(p_order_id) req
    order by req.product_id
  loop
    select * into v_inv
    from public.inventory
    where product_id = v_req.product_id
    for update;

    if not found then
      raise exception 'Inventory record missing for product %', v_req.product_id;
    end if;

    v_available := v_inv.quantity_on_hand - v_inv.quantity_reserved;
    if v_available < v_req.required_qty then
      raise exception 'Insufficient stock for product % (available: %, required: %)',
        v_req.product_id, v_available, v_req.required_qty;
    end if;

    update public.inventory
    set quantity_reserved = quantity_reserved + v_req.required_qty
    where product_id = v_req.product_id
    returning * into v_inv;

    v_idem_key := 'reserve:' || p_order_id::text || ':' || v_req.product_id::text;

    insert into public.inventory_movements (
      product_id,
      delta,
      reason,
      reference_id,
      created_by,
      idempotency_key,
      balance_after,
      reserved_after
    )
    values (
      v_req.product_id,
      0,
      'order_reservation',
      p_order_id,
      p_actor_id,
      v_idem_key,
      v_inv.quantity_on_hand,
      v_inv.quantity_reserved
    )
    on conflict (idempotency_key) where idempotency_key is not null do nothing;
  end loop;

  update public.orders
  set
    inventory_state = 'reserved',
    reservation_expires_at = coalesce(reservation_expires_at, now() + interval '30 minutes')
  where id = p_order_id;

  return jsonb_build_object(
    'status', 'reserved',
    'order_id', p_order_id,
    'inventory_state', 'reserved'
  );
end;
$$;

-- ============================================================================
-- 4. Idempotent Stock Release (Failed / Expired / Cancelled Payment)
-- ============================================================================

create or replace function public.release_order_inventory(
  p_order_id uuid,
  p_actor_id uuid default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.orders%rowtype;
  v_req record;
  v_inv public.inventory%rowtype;
  v_idem_key text;
begin
  select * into v_order
  from public.orders
  where id = p_order_id
  for update;

  if not found then
    raise exception 'Order % not found', p_order_id;
  end if;

  -- Idempotency: only release if currently reserved
  if v_order.inventory_state <> 'reserved' then
    return jsonb_build_object(
      'status', 'noop',
      'order_id', p_order_id,
      'inventory_state', v_order.inventory_state
    );
  end if;

  for v_req in
    select req.product_id, req.required_qty
    from public.calculate_order_product_requirements(p_order_id) req
    order by req.product_id
  loop
    select * into v_inv
    from public.inventory
    where product_id = v_req.product_id
    for update;

    if found then
      update public.inventory
      set quantity_reserved = greatest(0, quantity_reserved - v_req.required_qty)
      where product_id = v_req.product_id
      returning * into v_inv;

      v_idem_key := 'release:' || p_order_id::text || ':' || v_req.product_id::text;

      insert into public.inventory_movements (
        product_id,
        delta,
        reason,
        reference_id,
        created_by,
        idempotency_key,
        balance_after,
        reserved_after
      )
      values (
        v_req.product_id,
        0,
        'order_release',
        p_order_id,
        p_actor_id,
        v_idem_key,
        v_inv.quantity_on_hand,
        v_inv.quantity_reserved
      )
      on conflict (idempotency_key) where idempotency_key is not null do nothing;
    end if;
  end loop;

  update public.orders
  set inventory_state = 'released'
  where id = p_order_id;

  return jsonb_build_object(
    'status', 'released',
    'order_id', p_order_id,
    'inventory_state', 'released'
  );
end;
$$;

-- ============================================================================
-- 5. Idempotent Stock Deduction on Payment Confirmation
-- ============================================================================

create or replace function public.confirm_order_inventory_deduction(
  p_order_id uuid,
  p_actor_id uuid default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.orders%rowtype;
  v_req record;
  v_inv public.inventory%rowtype;
  v_available integer;
  v_idem_key text;
begin
  select * into v_order
  from public.orders
  where id = p_order_id
  for update;

  if not found then
    raise exception 'Order % not found', p_order_id;
  end if;

  -- Idempotency: prevent duplicate deduction
  if v_order.inventory_state = 'deducted' then
    return jsonb_build_object(
      'status', 'already_deducted',
      'order_id', p_order_id,
      'inventory_state', 'deducted'
    );
  end if;

  for v_req in
    select req.product_id, req.required_qty
    from public.calculate_order_product_requirements(p_order_id) req
    order by req.product_id
  loop
    select * into v_inv
    from public.inventory
    where product_id = v_req.product_id
    for update;

    if not found then
      raise exception 'Inventory record missing for product %', v_req.product_id;
    end if;

    if v_order.inventory_state = 'reserved' then
      if v_inv.quantity_on_hand < v_req.required_qty or v_inv.quantity_reserved < v_req.required_qty then
        raise exception 'Reserved stock mismatch for product %', v_req.product_id;
      end if;

      update public.inventory
      set
        quantity_on_hand = quantity_on_hand - v_req.required_qty,
        quantity_reserved = quantity_reserved - v_req.required_qty
      where product_id = v_req.product_id
      returning * into v_inv;
    else
      v_available := v_inv.quantity_on_hand - v_inv.quantity_reserved;
      if v_available < v_req.required_qty then
        raise exception 'Insufficient stock for product % (available: %, required: %)',
          v_req.product_id, v_available, v_req.required_qty;
      end if;

      update public.inventory
      set quantity_on_hand = quantity_on_hand - v_req.required_qty
      where product_id = v_req.product_id
      returning * into v_inv;
    end if;

    v_idem_key := 'deduct:' || p_order_id::text || ':' || v_req.product_id::text;

    insert into public.inventory_movements (
      product_id,
      delta,
      reason,
      reference_id,
      created_by,
      idempotency_key,
      balance_after,
      reserved_after
    )
    values (
      v_req.product_id,
      -v_req.required_qty,
      'order_fulfillment',
      p_order_id,
      p_actor_id,
      v_idem_key,
      v_inv.quantity_on_hand,
      v_inv.quantity_reserved
    )
    on conflict (idempotency_key) where idempotency_key is not null do nothing;
  end loop;

  update public.orders
  set
    inventory_state = 'deducted',
    status = case when status = 'pending' then 'confirmed' else status end
  where id = p_order_id;

  return jsonb_build_object(
    'status', 'deducted',
    'order_id', p_order_id,
    'inventory_state', 'deducted'
  );
end;
$$;

-- ============================================================================
-- 6. Admin Stock Adjustment Helper
-- ============================================================================

create or replace function public.adjust_product_inventory(
  p_product_id uuid,
  p_delta integer,
  p_reason text default 'manual_adjustment',
  p_reference_id uuid default null,
  p_idempotency_key text default null
)
returns public.inventory
language plpgsql
security definer
set search_path = public
as $$
declare
  v_inv public.inventory%rowtype;
  v_new_on_hand integer;
begin
  if auth.uid() is not null and not public.is_admin() then
    raise exception 'Unauthorized: only administrators can adjust inventory';
  end if;

  if p_idempotency_key is not null and exists (
    select 1 from public.inventory_movements where idempotency_key = p_idempotency_key
  ) then
    select * into v_inv from public.inventory where product_id = p_product_id;
    return v_inv;
  end if;

  select * into v_inv
  from public.inventory
  where product_id = p_product_id
  for update;

  if not found then
    raise exception 'Inventory record not found for product %', p_product_id;
  end if;

  v_new_on_hand := v_inv.quantity_on_hand + p_delta;
  if v_new_on_hand < 0 then
    raise exception 'Stock cannot become negative for product %', p_product_id;
  end if;
  if v_new_on_hand < v_inv.quantity_reserved then
    raise exception 'On-hand stock (%) cannot be less than reserved stock (%)',
      v_new_on_hand, v_inv.quantity_reserved;
  end if;

  update public.inventory
  set quantity_on_hand = v_new_on_hand
  where product_id = p_product_id
  returning * into v_inv;

  insert into public.inventory_movements (
    product_id,
    delta,
    reason,
    reference_id,
    created_by,
    idempotency_key,
    balance_after,
    reserved_after
  )
  values (
    p_product_id,
    p_delta,
    p_reason,
    p_reference_id,
    auth.uid(),
    p_idempotency_key,
    v_inv.quantity_on_hand,
    v_inv.quantity_reserved
  );

  return v_inv;
end;
$$;

-- ============================================================================
-- 7. Function Execute Permissions
-- ============================================================================

revoke all on function public.reserve_order_inventory(uuid, uuid) from public, anon, authenticated;
grant execute on function public.reserve_order_inventory(uuid, uuid) to service_role;

revoke all on function public.release_order_inventory(uuid, uuid) from public, anon, authenticated;
grant execute on function public.release_order_inventory(uuid, uuid) to service_role;

revoke all on function public.confirm_order_inventory_deduction(uuid, uuid) from public, anon, authenticated;
grant execute on function public.confirm_order_inventory_deduction(uuid, uuid) to service_role;

revoke all on function public.adjust_product_inventory(uuid, integer, text, uuid, text) from public, anon;
grant execute on function public.adjust_product_inventory(uuid, integer, text, uuid, text) to authenticated, service_role;

grant execute on function public.get_package_availability(uuid) to anon, authenticated, service_role;
grant execute on function public.calculate_cart_product_requirements(uuid) to authenticated, service_role;
grant execute on function public.calculate_order_product_requirements(uuid) to authenticated, service_role;
