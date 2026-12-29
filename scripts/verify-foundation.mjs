import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";

const root = process.cwd();

function read(relPath) {
  return fs.readFileSync(path.join(root, relPath), "utf8");
}

// 1. Verify migration files exist in sequential order
const migrations = [
  "supabase/migrations/0001_initial_schema.sql",
  "supabase/migrations/0002_complete_schema_and_security.sql",
  "supabase/migrations/0003_inventory_engine.sql",
  "supabase/migrations/0004_storage_buckets.sql",
];

for (const file of migrations) {
  assert.ok(fs.existsSync(path.join(root, file)), `Missing migration: ${file}`);
}

const allSql = migrations.map(read).join("\n");

// 2. Verify all 15 required tables exist
const requiredTables = [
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

for (const table of requiredTables) {
  const regex = new RegExp(`create table if not exists public\\.${table}\\b`, "i");
  assert.match(allSql, regex, `Missing table definition: public.${table}`);
}

// 3. Verify critical columns & constraints
assert.match(allSql, /parent_cart_item_id/i, "Missing parent_cart_item_id on cart_items");
assert.match(allSql, /chk_inventory_reserved_lte_on_hand/i, "Missing reserved <= on_hand constraint");
assert.match(allSql, /prevent_profile_role_escalation/i, "Missing role escalation trigger");

// 4. Verify all inventory engine functions
const requiredFunctions = [
  "get_package_availability",
  "calculate_cart_product_requirements",
  "calculate_order_product_requirements",
  "reserve_order_inventory",
  "release_order_inventory",
  "confirm_order_inventory_deduction",
  "adjust_product_inventory",
];

for (const fn of requiredFunctions) {
  const regex = new RegExp(`create or replace function public\\.${fn}\\b`, "i");
  assert.match(allSql, regex, `Missing SQL function: public.${fn}`);
}

// 5. Verify all 4 storage buckets
const requiredBuckets = ["products", "puja-packages", "categories", "banners"];
for (const bucket of requiredBuckets) {
  assert.ok(
    allSql.includes(`'${bucket}'`),
    `Missing storage bucket configuration: ${bucket}`
  );
}

console.log("Foundation SQL & schema contract verification passed.");
