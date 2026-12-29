import assert from "node:assert/strict";
import { createClient } from "@supabase/supabase-js";

const url = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").trim();
const serviceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY ?? "").trim();

assert.ok(url && serviceKey, "Missing Supabase env vars in .env.local");

const admin = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const TEMP_NOTE = "Temporary web-referenced composition — verify before launch";

// Reference compositions mapped strictly to the existing 36 products by slug.
// Format: [product_slug, quantity_in_base_unit, is_optional]
const compositions = {
  "satyanarayan-puja": [
    ["roli", 20, false],
    ["sindoor", 10, false],
    ["abir", 10, false],
    ["gulal", 10, false],
    ["whole-turmeric", 20, false],
    ["akshat-rice", 100, false],
    ["mauli-kalawa", 2, false],
    ["incense-sticks", 1, false],
    ["janeu", 2, false],
    ["clay-diya", 5, false],
    ["ghee", 100, false],
    ["cotton-wicks", 1, false],
    ["camphor", 25, false],
    ["betel-nut", 11, false],
    ["cloves", 5, false],
    ["cardamom", 5, false],
    ["honey", 50, false],
    ["jaggery", 50, false],
    ["gangajal", 100, false],
    ["panchmeva", 50, false],
    ["milk", 100, false],
    ["matchbox", 1, false],
    ["water-coconut", 2, false],
  ],
  "bhoomi-pujan": [
    ["roli", 25, false],
    ["sindoor", 15, false],
    ["whole-turmeric", 25, false],
    ["akshat-rice", 150, false],
    ["mauli-kalawa", 2, false],
    ["incense-sticks", 1, false],
    ["janeu", 2, false],
    ["clay-diya", 5, false],
    ["ghee", 100, false],
    ["cotton-wicks", 1, false],
    ["camphor", 25, false],
    ["betel-nut", 11, false],
    ["cloves", 5, false],
    ["cardamom", 5, false],
    ["honey", 50, false],
    ["gangajal", 100, false],
    ["panchmeva", 50, false],
    ["matchbox", 1, false],
    ["water-coconut", 2, false],
    ["saptadhanya", 100, false],
    ["saptamrittika", 50, false],
    ["panchratna", 1, false],
    ["mustard-seeds", 25, false],
  ],
  "griha-pravesh-havan": [
    ["roli", 25, false],
    ["sindoor", 15, false],
    ["whole-turmeric", 25, false],
    ["akshat-rice", 150, false],
    ["mauli-kalawa", 2, false],
    ["incense-sticks", 2, false],
    ["janeu", 5, false],
    ["clay-diya", 7, false],
    ["ghee", 250, false],
    ["cotton-wicks", 1, false],
    ["camphor", 50, false],
    ["betel-nut", 11, false],
    ["cloves", 10, false],
    ["cardamom", 10, false],
    ["honey", 50, false],
    ["jaggery", 50, false],
    ["gangajal", 100, false],
    ["panchmeva", 100, false],
    ["milk", 100, false],
    ["matchbox", 1, false],
    ["water-coconut", 2, false],
    ["sarvaushadhi", 50, false],
    ["saptamrittika", 50, false],
    ["saptadhanya", 100, false],
    ["mustard-seeds", 50, false],
  ],
  "durga-puja": [
    ["roli", 25, false],
    ["sindoor", 20, false],
    ["abir", 15, false],
    ["gulal", 15, false],
    ["whole-turmeric", 20, false],
    ["akshat-rice", 100, false],
    ["mauli-kalawa", 2, false],
    ["incense-sticks", 1, false],
    ["clay-diya", 5, false],
    ["clay-bowl", 1, false],
    ["ghee", 100, false],
    ["cotton-wicks", 1, false],
    ["camphor", 25, false],
    ["betel-nut", 11, false],
    ["cloves", 10, false],
    ["cardamom", 5, false],
    ["honey", 50, false],
    ["gangajal", 100, false],
    ["panchmeva", 50, false],
    ["matchbox", 1, false],
    ["water-coconut", 2, false],
    ["saptadhanya", 50, false],
    ["red-arwa-rice", 50, false],
  ],
  "vivah-puja": [
    ["roli", 30, false],
    ["sindoor", 25, false],
    ["abir", 20, false],
    ["gulal", 20, false],
    ["whole-turmeric", 50, false],
    ["akshat-rice", 200, false],
    ["yellow-arwa-rice", 100, false],
    ["red-arwa-rice", 100, false],
    ["mauli-kalawa", 3, false],
    ["janeu", 5, false],
    ["incense-sticks", 2, false],
    ["yellow-shawl", 1, true],
    ["white-shawl", 1, true],
    ["clay-diya", 5, false],
    ["ghee", 150, false],
    ["cotton-wicks", 1, false],
    ["camphor", 25, false],
    ["betel-nut", 21, false],
    ["cloves", 10, false],
    ["cardamom", 10, false],
    ["honey", 50, false],
    ["jaggery", 50, false],
    ["gangajal", 100, false],
    ["saffron", 1, true],
    ["panchmeva", 100, false],
    ["matchbox", 1, false],
    ["water-coconut", 2, false],
  ],
  "sunderkand-puja": [
    ["roli", 20, false],
    ["sindoor", 20, false],
    ["akshat-rice", 100, false],
    ["mauli-kalawa", 1, false],
    ["incense-sticks", 2, false],
    ["clay-diya", 5, false],
    ["flour-wicks", 1, false],
    ["ghee", 100, false],
    ["cotton-wicks", 1, false],
    ["camphor", 25, false],
    ["betel-nut", 5, false],
    ["cloves", 5, false],
    ["cardamom", 5, false],
    ["jaggery", 50, false],
    ["gangajal", 50, false],
    ["matchbox", 1, false],
    ["water-coconut", 1, false],
  ],
  "lakshmi-puja": [
    ["roli", 20, false],
    ["sindoor", 15, false],
    ["abir", 10, false],
    ["gulal", 10, false],
    ["whole-turmeric", 20, false],
    ["akshat-rice", 100, false],
    ["yellow-arwa-rice", 50, false],
    ["mauli-kalawa", 2, false],
    ["incense-sticks", 1, false],
    ["janeu", 2, false],
    ["clay-diya", 11, false],
    ["ghee", 150, false],
    ["cotton-wicks", 2, false],
    ["camphor", 25, false],
    ["betel-nut", 11, false],
    ["cloves", 5, false],
    ["cardamom", 5, false],
    ["honey", 50, false],
    ["gangajal", 100, false],
    ["saffron", 1, true],
    ["panchmeva", 100, false],
    ["matchbox", 1, false],
    ["water-coconut", 2, false],
  ],
  "rudrabhishek-puja": [
    ["roli", 15, false],
    ["abir", 10, false],
    ["gulal", 10, false],
    ["akshat-rice", 100, false],
    ["mauli-kalawa", 1, false],
    ["incense-sticks", 1, false],
    ["janeu", 2, false],
    ["clay-diya", 3, false],
    ["ghee", 100, false],
    ["cotton-wicks", 1, false],
    ["camphor", 25, false],
    ["betel-nut", 7, false],
    ["cloves", 5, false],
    ["cardamom", 5, false],
    ["honey", 100, false],
    ["jaggery", 50, false],
    ["gangajal", 250, false],
    ["milk", 250, false],
    ["matchbox", 1, false],
    ["water-coconut", 1, false],
  ],
  "tilak-puja": [
    ["roli", 20, false],
    ["sindoor", 10, false],
    ["whole-turmeric", 25, false],
    ["akshat-rice", 100, false],
    ["yellow-arwa-rice", 100, false],
    ["mauli-kalawa", 2, false],
    ["incense-sticks", 1, false],
    ["yellow-shawl", 1, true],
    ["clay-diya", 2, false],
    ["ghee", 50, false],
    ["cotton-wicks", 1, false],
    ["camphor", 15, false],
    ["betel-nut", 11, false],
    ["panchmeva", 100, false],
    ["jaggery", 50, false],
    ["matchbox", 1, false],
    ["water-coconut", 1, false],
  ],
  "dhwaja-puja": [
    ["roli", 15, false],
    ["sindoor", 15, false],
    ["whole-turmeric", 15, false],
    ["akshat-rice", 50, false],
    ["mauli-kalawa", 2, false],
    ["incense-sticks", 1, false],
    ["clay-diya", 3, false],
    ["ghee", 50, false],
    ["cotton-wicks", 1, false],
    ["camphor", 20, false],
    ["betel-nut", 5, false],
    ["gangajal", 50, false],
    ["matchbox", 1, false],
    ["water-coconut", 1, false],
  ],
  "ganesh-puja": [
    ["roli", 20, false],
    ["sindoor", 15, false],
    ["abir", 10, false],
    ["gulal", 10, false],
    ["whole-turmeric", 20, false],
    ["akshat-rice", 100, false],
    ["mauli-kalawa", 2, false],
    ["incense-sticks", 1, false],
    ["janeu", 2, false],
    ["clay-diya", 5, false],
    ["ghee", 100, false],
    ["cotton-wicks", 1, false],
    ["camphor", 25, false],
    ["betel-nut", 11, false],
    ["cloves", 5, false],
    ["cardamom", 5, false],
    ["honey", 50, false],
    ["jaggery", 50, false],
    ["gangajal", 100, false],
    ["panchmeva", 50, false],
    ["matchbox", 1, false],
    ["water-coconut", 1, false],
  ],
};

async function run() {
  const [{ data: pkgs }, { data: prods }] = await Promise.all([
    admin.from("puja_packages").select("id, slug, name"),
    admin.from("products").select("id, slug, name, measurement_unit"),
  ]);

  const pkgBySlug = new Map((pkgs ?? []).map((p) => [p.slug, p]));
  const prodBySlug = new Map((prods ?? []).map((p) => [p.slug, p]));

  const rowsToUpsert = [];
  for (const [pkgSlug, items] of Object.entries(compositions)) {
    const pkg = pkgBySlug.get(pkgSlug);
    assert.ok(pkg, `Missing package slug: ${pkgSlug}`);

    items.forEach(([prodSlug, qty, isOptional], idx) => {
      const prod = prodBySlug.get(prodSlug);
      assert.ok(prod, `Missing product slug: ${prodSlug}`);
      rowsToUpsert.push({
        package_id: pkg.id,
        product_id: prod.id,
        quantity: qty,
        measurement_unit: prod.measurement_unit || "unit",
        is_optional: isOptional,
        sort_order: idx + 1,
        notes: TEMP_NOTE,
      });
    });
  }

  const { error } = await admin
    .from("package_items")
    .upsert(rowsToUpsert, { onConflict: "package_id,product_id" });
  if (error) throw new Error(`Upsert package_items failed: ${error.message}`);

  const { count } = await admin
    .from("package_items")
    .select("id", { count: "exact", head: true });
  console.log(`Seeded temporary package_items rows: ${count}`);

  // Print live buildable kit counts per package
  for (const pkg of pkgs ?? []) {
    const { data: avail } = await admin.rpc("get_package_availability", {
      p_package_id: pkg.id,
    });
    console.log(`  - ${pkg.name}: ${avail} kits ready`);
  }
}

run().catch((err) => {
  console.error("PACKAGE COMPOSITION SEED FAILED:", err);
  process.exitCode = 1;
});
