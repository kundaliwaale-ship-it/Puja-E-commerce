import assert from "node:assert/strict";
import { createClient } from "@supabase/supabase-js";

const url = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").trim();
const anonKey = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "").trim();
const serviceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY ?? "").trim();

assert.ok(url && anonKey && serviceKey, "Missing Supabase env vars in .env.local");

const admin = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});
const anon = createClient(url, anonKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const created = {
  userId: null,
  categoryId: null,
  productIds: [],
  packageIds: [],
  cartId: null,
  orderIds: [],
};

async function run() {
  // 1. Check all 15 tables exist
  const tables = [
    "profiles",
    "addresses",
    "categories",
    "products",
    "inventory",
    "inventory_movements",
    "puja_packages",
    "package_items",
    "carts",
    "cart_items",
    "orders",
    "order_items",
    "payments",
    "coupons",
    "settings",
  ];

  for (const tbl of tables) {
    const { error } = await admin.from(tbl).select("*").limit(1);
    assert.equal(error, null, `Table check failed for ${tbl}: ${error?.message}`);
  }
  console.log("1. All 15 tables verified.");

  // 2. Check all 4 storage buckets exist
  const { data: buckets, error: bucketErr } = await admin.storage.listBuckets();
  assert.equal(bucketErr, null, `Bucket list failed: ${bucketErr?.message}`);
  const bucketNames = new Set((buckets ?? []).map((b) => b.name));
  for (const b of ["products", "puja-packages", "categories", "banners"]) {
    assert.ok(bucketNames.has(b), `Missing storage bucket: ${b}`);
  }
  console.log("2. All 4 storage buckets verified.");

  // 3. Create test user via Auth Admin -> verifies handle_new_user trigger
  const email = `verify-${Date.now()}@example.com`;
  const { data: userRes, error: userErr } = await admin.auth.admin.createUser({
    email,
    password: "TestPassword123!",
    email_confirm: true,
  });
  assert.equal(userErr, null, `Create test user failed: ${userErr?.message}`);
  created.userId = userRes.user.id;

  const { data: profile, error: profErr } = await admin
    .from("profiles")
    .select("*")
    .eq("id", created.userId)
    .single();
  assert.equal(profErr, null, `Profile trigger check failed: ${profErr?.message}`);
  assert.equal(profile.role, "customer");

  // 4. Create category & individual products -> verifies auto-inventory trigger
  const suffix = Date.now();
  const { data: cat, error: catErr } = await admin
    .from("categories")
    .insert({ name: `Test Cat ${suffix}`, slug: `test-cat-${suffix}` })
    .select("*")
    .single();
  assert.equal(catErr, null, `Create category failed: ${catErr?.message}`);
  created.categoryId = cat.id;

  const { data: prods, error: prodErr } = await admin
    .from("products")
    .insert([
      {
        category_id: cat.id,
        sku: `TEST-CAMPHOR-${suffix}`,
        name: "Test Camphor",
        slug: `test-camphor-${suffix}`,
        unit_label: "100 gm",
        unit_quantity: 100,
        measurement_unit: "gm",
        price_paise: 15000,
      },
      {
        category_id: cat.id,
        sku: `TEST-KALASH-${suffix}`,
        name: "Test Kalash",
        slug: `test-kalash-${suffix}`,
        unit_label: "1 piece",
        unit_quantity: 1,
        measurement_unit: "piece",
        price_paise: 45000,
      },
    ])
    .select("*");
  assert.equal(prodErr, null, `Create products failed: ${prodErr?.message}`);
  created.productIds = prods.map((p) => p.id);
  const [camphor, kalash] = prods;

  // Stock via adjust_product_inventory
  const { error: adj1 } = await admin.rpc("adjust_product_inventory", {
    p_product_id: camphor.id,
    p_delta: 10,
    p_reason: "initial_stock",
  });
  assert.equal(adj1, null, `Stock camphor failed: ${adj1?.message}`);
  const { error: adj2 } = await admin.rpc("adjust_product_inventory", {
    p_product_id: kalash.id,
    p_delta: 5,
    p_reason: "initial_stock",
  });
  assert.equal(adj2, null, `Stock kalash failed: ${adj2?.message}`);

  // 5. Create 2 puja packages sharing camphor
  const { data: pkgs, error: pkgErr } = await admin
    .from("puja_packages")
    .insert([
      {
        name: `Satyanarayan Test ${suffix}`,
        slug: `satyanarayan-test-${suffix}`,
        puja_type: "Satyanarayan Puja",
        price_paise: 120000,
      },
      {
        name: `Lakshmi Test ${suffix}`,
        slug: `lakshmi-test-${suffix}`,
        puja_type: "Lakshmi Puja",
        price_paise: 95000,
      },
    ])
    .select("*");
  assert.equal(pkgErr, null, `Create packages failed: ${pkgErr?.message}`);
  created.packageIds = pkgs.map((p) => p.id);
  const [pkgA, pkgB] = pkgs;

  const { error: piErr } = await admin.from("package_items").insert([
    { package_id: pkgA.id, product_id: camphor.id, quantity: 2, measurement_unit: "100 gm" },
    { package_id: pkgA.id, product_id: kalash.id, quantity: 1, measurement_unit: "piece" },
    { package_id: pkgB.id, product_id: camphor.id, quantity: 3, measurement_unit: "100 gm" },
  ]);
  assert.equal(piErr, null, `Add package items failed: ${piErr?.message}`);

  // 6. Verify get_package_availability
  const { data: availA } = await anon.rpc("get_package_availability", { p_package_id: pkgA.id });
  const { data: availB } = await anon.rpc("get_package_availability", { p_package_id: pkgB.id });
  assert.equal(availA, 5, `Expected pkgA availability 5, got ${availA}`);
  assert.equal(availB, 3, `Expected pkgB availability 3, got ${availB}`);

  // 7. Cart with 2 packages + extra product linked to parent_cart_item_id
  const { data: cart } = await admin
    .from("carts")
    .insert({ user_id: created.userId, status: "active" })
    .select("*")
    .single();
  created.cartId = cart.id;

  const { data: pkgACartItem } = await admin
    .from("cart_items")
    .insert({ cart_id: cart.id, item_type: "package", package_id: pkgA.id, quantity: 1 })
    .select("*")
    .single();

  await admin.from("cart_items").insert([
    { cart_id: cart.id, item_type: "package", package_id: pkgB.id, quantity: 1 },
    {
      cart_id: cart.id,
      item_type: "product",
      product_id: camphor.id,
      parent_cart_item_id: pkgACartItem.id,
      quantity: 1,
    },
  ]);

  const { data: cartReqs } = await admin.rpc("calculate_cart_product_requirements", {
    p_cart_id: cart.id,
  });
  const camphorReq = cartReqs.find((r) => r.product_id === camphor.id);
  assert.equal(camphorReq?.required_qty, 6, "Expected camphor cart requirement 6");

  // 8. Order + Reserve + Idempotency + Release + Confirm Deduction
  const { data: order } = await admin
    .from("orders")
    .insert({
      order_number: `ORD-LIVE-${suffix}`,
      user_id: created.userId,
      subtotal_paise: 230000,
      total_paise: 230000,
      shipping_address: { city: "Pune" },
    })
    .select("*")
    .single();
  created.orderIds.push(order.id);

  await admin.from("order_items").insert([
    {
      order_id: order.id,
      item_type: "package",
      package_id: pkgA.id,
      title_snapshot: pkgA.name,
      unit_price_paise: 120000,
      quantity: 1,
      line_total_paise: 120000,
    },
    {
      order_id: order.id,
      item_type: "package",
      package_id: pkgB.id,
      title_snapshot: pkgB.name,
      unit_price_paise: 95000,
      quantity: 1,
      line_total_paise: 95000,
    },
    {
      order_id: order.id,
      item_type: "product",
      product_id: camphor.id,
      title_snapshot: camphor.name,
      unit_price_paise: 15000,
      quantity: 1,
      line_total_paise: 15000,
    },
  ]);

  const { data: res1 } = await admin.rpc("reserve_order_inventory", { p_order_id: order.id });
  assert.equal(res1.status, "reserved");
  const { data: res2 } = await admin.rpc("reserve_order_inventory", { p_order_id: order.id });
  assert.equal(res2.status, "already_reserved");

  const { data: rel1 } = await admin.rpc("release_order_inventory", { p_order_id: order.id });
  assert.equal(rel1.status, "released");
  const { data: rel2 } = await admin.rpc("release_order_inventory", { p_order_id: order.id });
  assert.equal(rel2.status, "noop");

  // Re-reserve & confirm deduction twice (must deduct only once)
  await admin.from("orders").update({ inventory_state: "none" }).eq("id", order.id);
  await admin.rpc("reserve_order_inventory", { p_order_id: order.id });
  const { data: ded1 } = await admin.rpc("confirm_order_inventory_deduction", {
    p_order_id: order.id,
  });
  assert.equal(ded1.status, "deducted");
  const { data: ded2 } = await admin.rpc("confirm_order_inventory_deduction", {
    p_order_id: order.id,
  });
  assert.equal(ded2.status, "already_deducted");

  const { data: invAfter } = await admin
    .from("inventory")
    .select("*")
    .eq("product_id", camphor.id)
    .single();
  assert.equal(invAfter.quantity_on_hand, 4);
  assert.equal(invAfter.quantity_reserved, 0);

  // 9. Prevent overselling
  const { data: oversellOrder } = await admin
    .from("orders")
    .insert({
      order_number: `ORD-OVER-${suffix}`,
      user_id: created.userId,
      subtotal_paise: 75000,
      total_paise: 75000,
      shipping_address: { city: "Pune" },
    })
    .select("*")
    .single();
  created.orderIds.push(oversellOrder.id);

  await admin.from("order_items").insert({
    order_id: oversellOrder.id,
    item_type: "product",
    product_id: camphor.id,
    title_snapshot: camphor.name,
    unit_price_paise: 15000,
    quantity: 5,
    line_total_paise: 75000,
  });

  const { error: oversellErr } = await admin.rpc("reserve_order_inventory", {
    p_order_id: oversellOrder.id,
  });
  assert.ok(oversellErr, "Expected overselling reservation to fail");

  // 10. Prevent unauthorized inventory modification by anon/customer
  const { error: unauthErr } = await anon.rpc("adjust_product_inventory", {
    p_product_id: camphor.id,
    p_delta: 50,
    p_reason: "manual_adjustment",
  });
  assert.ok(unauthErr, "Expected anon inventory adjustment to be blocked");

  console.log("3. All live inventory engine, package, cart, and security tests PASSED.");
}

async function cleanup() {
  for (const orderId of created.orderIds) {
    await admin.from("orders").delete().eq("id", orderId);
  }
  if (created.cartId) {
    await admin.from("carts").delete().eq("id", created.cartId);
  }
  for (const pkgId of created.packageIds) {
    await admin.from("puja_packages").delete().eq("id", pkgId);
  }
  for (const prodId of created.productIds) {
    await admin.from("products").delete().eq("id", prodId);
  }
  if (created.categoryId) {
    await admin.from("categories").delete().eq("id", created.categoryId);
  }
  if (created.userId) {
    await admin.auth.admin.deleteUser(created.userId);
  }
}

run()
  .catch((err) => {
    console.error("LIVE VERIFICATION FAILED:", err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await cleanup();
  });
