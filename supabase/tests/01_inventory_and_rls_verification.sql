-- Verification Test Suite for Puja E-Commerce Database & Inventory Engine
-- Covers all 12 scenarios from TASK 7 inside a rolled-back transaction.
-- Run in Supabase SQL Editor or psql after applying migrations 0001 through 0004.

begin;

do $$
declare
  v_cat_id uuid;
  v_prod_camphor uuid;
  v_prod_agarbatti uuid;
  v_prod_kalash uuid;
  v_pkg_satyanarayan uuid;
  v_pkg_lakshmi uuid;
  v_avail integer;
  v_user_id uuid := gen_random_uuid();
  v_cart_id uuid;
  v_pkg_cart_item_id uuid;
  v_order_id uuid;
  v_order_oversell_id uuid;
  v_res jsonb;
  v_inv public.inventory%rowtype;
  v_req_qty integer;
  v_unauthorized_failed boolean := false;
  v_oversell_failed boolean := false;
begin
  -- Setup test user in auth.users -> triggers profile creation
  insert into auth.users (id, email)
  values (v_user_id, 'test-customer@example.com');

  -- 1. Creating individual products (auto-creates inventory rows via trigger)
  insert into public.categories (name, slug)
  values ('Test Samagri', 'test-samagri')
  returning id into v_cat_id;

  insert into public.products (category_id, sku, name, slug, unit_label, unit_quantity, measurement_unit, price_paise)
  values
    (v_cat_id, 'TEST-CAMPHOR', 'Pure Bhimseni Camphor', 'test-camphor', '100 gm', 100, 'gm', 15000)
  returning id into v_prod_camphor;

  insert into public.products (category_id, sku, name, slug, unit_label, unit_quantity, measurement_unit, price_paise)
  values
    (v_cat_id, 'TEST-AGARBATTI', 'Sandalwood Agarbatti', 'test-agarbatti', '1 pack', 1, 'pack', 8000)
  returning id into v_prod_agarbatti;

  insert into public.products (category_id, sku, name, slug, unit_label, unit_quantity, measurement_unit, price_paise)
  values
    (v_cat_id, 'TEST-KALASH', 'Copper Kalash', 'test-kalash', '1 piece', 1, 'piece', 45000)
  returning id into v_prod_kalash;

  -- Stock products via admin adjustment function
  perform public.adjust_product_inventory(v_prod_camphor, 10, 'initial_stock');
  perform public.adjust_product_inventory(v_prod_agarbatti, 10, 'initial_stock');
  perform public.adjust_product_inventory(v_prod_kalash, 5, 'initial_stock');

  -- 2. Creating puja packages
  insert into public.puja_packages (name, slug, puja_type, price_paise)
  values ('Satyanarayan Puja Kit', 'test-satyanarayan', 'Satyanarayan Puja', 120000)
  returning id into v_pkg_satyanarayan;

  insert into public.puja_packages (name, slug, puja_type, price_paise)
  values ('Lakshmi Puja Kit', 'test-lakshmi', 'Lakshmi Puja', 95000)
  returning id into v_pkg_lakshmi;

  -- 3. Adding multiple products to a package
  insert into public.package_items (package_id, product_id, quantity, measurement_unit)
  values
    (v_pkg_satyanarayan, v_prod_camphor, 2, '100 gm'),
    (v_pkg_satyanarayan, v_prod_agarbatti, 2, 'pack'),
    (v_pkg_satyanarayan, v_prod_kalash, 1, 'piece');

  -- 4. Using one product (camphor + agarbatti) in multiple packages
  insert into public.package_items (package_id, product_id, quantity, measurement_unit)
  values
    (v_pkg_lakshmi, v_prod_camphor, 3, '100 gm'),
    (v_pkg_lakshmi, v_prod_agarbatti, 1, 'pack');

  -- 5. Calculating package availability
  -- Satyanarayan needs 2 camphor (10/2=5), 2 agarbatti (10/2=5), 1 kalash (5/1=5) => 5
  v_avail := public.get_package_availability(v_pkg_satyanarayan);
  assert v_avail = 5, format('Expected Satyanarayan availability 5, got %s', v_avail);

  -- Lakshmi needs 3 camphor (10/3=3), 1 agarbatti (10/1=10) => 3
  v_avail := public.get_package_availability(v_pkg_lakshmi);
  assert v_avail = 3, format('Expected Lakshmi availability 3, got %s', v_avail);

  -- 6 & 7. Purchasing two packages that share inventory + adding extra individual product to package
  insert into public.carts (user_id, status) values (v_user_id, 'active') returning id into v_cart_id;

  insert into public.cart_items (cart_id, item_type, package_id, quantity)
  values (v_cart_id, 'package', v_pkg_satyanarayan, 1)
  returning id into v_pkg_cart_item_id;

  insert into public.cart_items (cart_id, item_type, package_id, quantity)
  values (v_cart_id, 'package', v_pkg_lakshmi, 1);

  -- Extra camphor attached to Satyanarayan package cart item
  insert into public.cart_items (cart_id, item_type, product_id, parent_cart_item_id, quantity)
  values (v_cart_id, 'product', v_prod_camphor, v_pkg_cart_item_id, 1);

  -- Camphor requirement = 2 (Satyanarayan) + 3 (Lakshmi) + 1 (Extra) = 6
  select required_qty into v_req_qty
  from public.calculate_cart_product_requirements(v_cart_id)
  where product_id = v_prod_camphor;
  assert v_req_qty = 6, format('Expected cart camphor requirement 6, got %s', v_req_qty);

  -- Create order mirroring the cart
  insert into public.orders (order_number, user_id, subtotal_paise, total_paise, shipping_address)
  values ('ORD-TEST-001', v_user_id, 230000, 230000, '{"city":"Pune"}'::jsonb)
  returning id into v_order_id;

  insert into public.order_items (order_id, item_type, package_id, title_snapshot, unit_price_paise, quantity, line_total_paise)
  values
    (v_order_id, 'package', v_pkg_satyanarayan, 'Satyanarayan Puja Kit', 120000, 1, 120000),
    (v_order_id, 'package', v_pkg_lakshmi, 'Lakshmi Puja Kit', 95000, 1, 95000);

  insert into public.order_items (order_id, item_type, product_id, title_snapshot, unit_price_paise, quantity, line_total_paise)
  values (v_order_id, 'product', v_prod_camphor, 'Pure Bhimseni Camphor', 15000, 1, 15000);

  -- 8. Reserving stock (and idempotency)
  v_res := public.reserve_order_inventory(v_order_id, v_user_id);
  assert v_res ->> 'status' = 'reserved', 'Expected status=reserved';
  v_res := public.reserve_order_inventory(v_order_id, v_user_id);
  assert v_res ->> 'status' = 'already_reserved', 'Expected idempotent already_reserved';

  select * into v_inv from public.inventory where product_id = v_prod_camphor;
  assert v_inv.quantity_on_hand = 10 and v_inv.quantity_reserved = 6, 'Expected camphor 10 on_hand, 6 reserved';

  -- 9. Releasing stock (and idempotency)
  v_res := public.release_order_inventory(v_order_id, v_user_id);
  assert v_res ->> 'status' = 'released', 'Expected status=released';
  v_res := public.release_order_inventory(v_order_id, v_user_id);
  assert v_res ->> 'status' = 'noop', 'Expected idempotent noop on second release';

  select * into v_inv from public.inventory where product_id = v_prod_camphor;
  assert v_inv.quantity_on_hand = 10 and v_inv.quantity_reserved = 0, 'Expected camphor reserved back to 0';

  -- Re-reserve and 10. Confirm payment and deduct stock exactly once
  update public.orders set inventory_state = 'none' where id = v_order_id;
  perform public.reserve_order_inventory(v_order_id, v_user_id);
  v_res := public.confirm_order_inventory_deduction(v_order_id, v_user_id);
  assert v_res ->> 'status' = 'deducted', 'Expected status=deducted';
  v_res := public.confirm_order_inventory_deduction(v_order_id, v_user_id);
  assert v_res ->> 'status' = 'already_deducted', 'Expected idempotent already_deducted';

  select * into v_inv from public.inventory where product_id = v_prod_camphor;
  assert v_inv.quantity_on_hand = 4 and v_inv.quantity_reserved = 0, 'Expected camphor deducted once to 4';

  -- 11. Preventing overselling (only 4 camphor left, try reserving 5)
  insert into public.orders (order_number, user_id, subtotal_paise, total_paise, shipping_address)
  values ('ORD-TEST-OVERSELL', v_user_id, 75000, 75000, '{"city":"Pune"}'::jsonb)
  returning id into v_order_oversell_id;

  insert into public.order_items (order_id, item_type, product_id, title_snapshot, unit_price_paise, quantity, line_total_paise)
  values (v_order_oversell_id, 'product', v_prod_camphor, 'Pure Bhimseni Camphor', 15000, 5, 75000);

  begin
    perform public.reserve_order_inventory(v_order_oversell_id, v_user_id);
  exception when others then
    v_oversell_failed := true;
  end;
  assert v_oversell_failed, 'Expected overselling reservation to fail';

  -- 12. Preventing unauthorized inventory modification by non-admin customer
  perform set_config('request.jwt.claim.sub', v_user_id::text, true);
  perform set_config('request.jwt.claim.role', 'authenticated', true);
  begin
    perform public.adjust_product_inventory(v_prod_camphor, 100, 'manual_adjustment');
  exception when others then
    v_unauthorized_failed := true;
  end;
  assert v_unauthorized_failed, 'Expected non-admin inventory adjustment to fail';

  raise notice 'ALL 12 DATABASE & INVENTORY ENGINE TESTS PASSED';
end $$;

rollback;
