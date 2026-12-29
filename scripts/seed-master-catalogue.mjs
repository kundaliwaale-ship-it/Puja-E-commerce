import assert from "node:assert/strict";
import { createClient } from "@supabase/supabase-js";

const url = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").trim();
const serviceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY ?? "").trim();

assert.ok(url && serviceKey, "Missing Supabase env vars in .env.local");

const admin = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

// 14 Suggested Product Categories
const categories = [
  { name: "Puja Essentials", slug: "puja-essentials", sort_order: 1 },
  { name: "Sacred Threads", slug: "sacred-threads", sort_order: 2 },
  { name: "Incense & Dhoop", slug: "incense-dhoop", sort_order: 3 },
  { name: "Diyas & Lighting", slug: "diyas-lighting", sort_order: 4 },
  { name: "Puja Consumables", slug: "puja-consumables", sort_order: 5 },
  { name: "Grains & Cereals", slug: "grains-cereals", sort_order: 6 },
  { name: "Spices", slug: "spices", sort_order: 7 },
  { name: "Dry Fruits", slug: "dry-fruits", sort_order: 8 },
  { name: "Havan Samagri", slug: "havan-samagri", sort_order: 9 },
  { name: "Puja Utensils", slug: "puja-utensils", sort_order: 10 },
  { name: "Clothing & Vastra", slug: "clothing-vastra", sort_order: 11 },
  { name: "Fruits & Offerings", slug: "fruits-offerings", sort_order: 12 },
  { name: "Sacred Water", slug: "sacred-water", sort_order: 13 },
  { name: "Religious Accessories", slug: "religious-accessories", sort_order: 14 },
];

// 11 Active Puja Packages (excluding the 2 unverified handwritten entries)
// Prices are temporary development dummy values (is_demo_data = true).
const pujaPackages = [
  { name: "Satyanarayan Puja Kit", hindi_name: "सत्यनारायण पूजा सामग्री", slug: "satyanarayan-puja", puja_type: "Satyanarayan Puja", price_paise: 100000, is_featured: true },
  { name: "Bhoomi Pujan Kit", hindi_name: "भूमि पूजन सामग्री", slug: "bhoomi-pujan", puja_type: "Bhoomi Pujan", price_paise: 100000, is_featured: true },
  { name: "Griha Pravesh Havan Kit", hindi_name: "गृहप्रवेश हवन सामग्री", slug: "griha-pravesh-havan", puja_type: "Griha Pravesh", price_paise: 100000, is_featured: true },
  { name: "Durga Puja Kit", hindi_name: "दुर्गा पूजा सामग्री", slug: "durga-puja", puja_type: "Durga Puja", price_paise: 100000, is_featured: false },
  { name: "Vivah Puja Kit", hindi_name: "विवाह सामग्री", slug: "vivah-puja", puja_type: "Vivah Puja", price_paise: 100000, is_featured: false },
  { name: "Sunderkand Puja Kit", hindi_name: "सुन्दरकाण्ड पूजन सामग्री", slug: "sunderkand-puja", puja_type: "Sunderkand Puja", price_paise: 100000, is_featured: false },
  { name: "Lakshmi Puja Kit", hindi_name: "लक्ष्मी पूजन सामग्री", slug: "lakshmi-puja", puja_type: "Lakshmi Puja", price_paise: 100000, is_featured: true },
  { name: "Rudrabhishek Puja Kit", hindi_name: "रुद्राभिषेक पूजन सामग्री", slug: "rudrabhishek-puja", puja_type: "Rudrabhishek Puja", price_paise: 100000, is_featured: false },
  { name: "Tilak Puja Kit", hindi_name: "तिलक पूजन सामग्री", slug: "tilak-puja", puja_type: "Tilak Puja", price_paise: 100000, is_featured: false },
  { name: "Dhwaja Puja Kit", hindi_name: "ध्वजा पूजन सामग्री", slug: "dhwaja-puja", puja_type: "Dhwaja Puja", price_paise: 100000, is_featured: false },
  { name: "Ganesh Puja Kit", hindi_name: "गणेश पूजन सामग्री", slug: "ganesh-puja", puja_type: "Ganesh Puja", price_paise: 100000, is_featured: true },
];

// 36 Individual Puja Products
// Temporary development SKUs, dummy prices (₹100 = 10000 paise), and dev stock quantities.
// No descriptions or religious claims invented.
const products = [
  { sku: "DEV-001", name: "Roli", hindi_name: "रोली", slug: "roli", category_slug: "puja-essentials", measurement_unit: "g", unit_quantity: 1, unit_label: "g", sample_stock: 500 },
  { sku: "DEV-002", name: "Sindoor", hindi_name: "सिंदूर", slug: "sindoor", category_slug: "puja-essentials", measurement_unit: "g", unit_quantity: 1, unit_label: "g", sample_stock: 500 },
  { sku: "DEV-003", name: "Abir", hindi_name: "अबीर", slug: "abir", category_slug: "puja-essentials", measurement_unit: "g", unit_quantity: 1, unit_label: "g", sample_stock: 500 },
  { sku: "DEV-004", name: "Gulal", hindi_name: "गुलाल", slug: "gulal", category_slug: "puja-essentials", measurement_unit: "g", unit_quantity: 1, unit_label: "g", sample_stock: 500 },
  { sku: "DEV-005", name: "Whole Turmeric", hindi_name: "हल्दी पूर्ण", slug: "whole-turmeric", category_slug: "puja-essentials", measurement_unit: "g", unit_quantity: 1, unit_label: "g", sample_stock: 500 },
  { sku: "DEV-006", name: "Akshat / Rice", hindi_name: "अक्षत / चावल", slug: "akshat-rice", category_slug: "grains-cereals", measurement_unit: "g", unit_quantity: 1, unit_label: "g", sample_stock: 2000 },
  { sku: "DEV-007", name: "Mauli / Kalawa", hindi_name: "मौली", slug: "mauli-kalawa", category_slug: "sacred-threads", measurement_unit: "piece", unit_quantity: 1, unit_label: "piece", sample_stock: 100 },
  { sku: "DEV-008", name: "Incense Sticks", hindi_name: "अगरबत्ती", slug: "incense-sticks", category_slug: "incense-dhoop", measurement_unit: "pack", unit_quantity: 1, unit_label: "pack", sample_stock: 100 },
  { sku: "DEV-009", name: "Janeu", hindi_name: "जनेऊ", slug: "janeu", category_slug: "sacred-threads", measurement_unit: "piece", unit_quantity: 1, unit_label: "piece", sample_stock: 100 },
  { sku: "DEV-010", name: "Black Shawl", hindi_name: "काला शाल", slug: "black-shawl", category_slug: "clothing-vastra", measurement_unit: "piece", unit_quantity: 1, unit_label: "piece", sample_stock: 50 },
  { sku: "DEV-011", name: "Yellow Shawl", hindi_name: "पीला शाल", slug: "yellow-shawl", category_slug: "clothing-vastra", measurement_unit: "piece", unit_quantity: 1, unit_label: "piece", sample_stock: 50 },
  { sku: "DEV-012", name: "White Shawl", hindi_name: "सफेद शाल", slug: "white-shawl", category_slug: "clothing-vastra", measurement_unit: "piece", unit_quantity: 1, unit_label: "piece", sample_stock: 50 },
  { sku: "DEV-013", name: "Clay Diya", hindi_name: "मिट्टी का दीपक", slug: "clay-diya", category_slug: "diyas-lighting", measurement_unit: "piece", unit_quantity: 1, unit_label: "piece", sample_stock: 200 },
  { sku: "DEV-014", name: "Ghee", hindi_name: "घी", slug: "ghee", category_slug: "puja-consumables", measurement_unit: "g", unit_quantity: 1, unit_label: "g", sample_stock: 2000 },
  { sku: "DEV-015", name: "Cotton Wicks", hindi_name: "रुई बत्ती", slug: "cotton-wicks", category_slug: "diyas-lighting", measurement_unit: "pack", unit_quantity: 1, unit_label: "pack", sample_stock: 150 },
  { sku: "DEV-016", name: "Clay Bowl", hindi_name: "मिट्टी का कटोरा", slug: "clay-bowl", category_slug: "puja-utensils", measurement_unit: "piece", unit_quantity: 1, unit_label: "piece", sample_stock: 100 },
  { sku: "DEV-017", name: "Camphor", hindi_name: "कपूर", slug: "camphor", category_slug: "puja-consumables", measurement_unit: "g", unit_quantity: 1, unit_label: "g", sample_stock: 1000 },
  { sku: "DEV-018", name: "Betel Nut", hindi_name: "सुपारी", slug: "betel-nut", category_slug: "puja-consumables", measurement_unit: "piece", unit_quantity: 1, unit_label: "piece", sample_stock: 200 },
  { sku: "DEV-019", name: "Cloves", hindi_name: "लौंग", slug: "cloves", category_slug: "spices", measurement_unit: "g", unit_quantity: 1, unit_label: "g", sample_stock: 500 },
  { sku: "DEV-020", name: "Cardamom", hindi_name: "इलायची", slug: "cardamom", category_slug: "spices", measurement_unit: "g", unit_quantity: 1, unit_label: "g", sample_stock: 500 },
  { sku: "DEV-021", name: "Yellow Arwa Rice", hindi_name: "अरवा चावल (पीला)", slug: "yellow-arwa-rice", category_slug: "grains-cereals", measurement_unit: "g", unit_quantity: 1, unit_label: "g", sample_stock: 1000 },
  { sku: "DEV-022", name: "Red Arwa Rice", hindi_name: "अरवा चावल (लाल)", slug: "red-arwa-rice", category_slug: "grains-cereals", measurement_unit: "g", unit_quantity: 1, unit_label: "g", sample_stock: 1000 },
  { sku: "DEV-023", name: "Honey", hindi_name: "मधु", slug: "honey", category_slug: "puja-consumables", measurement_unit: "ml", unit_quantity: 1, unit_label: "ml", sample_stock: 1000 },
  { sku: "DEV-024", name: "Jaggery", hindi_name: "गुड़", slug: "jaggery", category_slug: "puja-consumables", measurement_unit: "g", unit_quantity: 1, unit_label: "g", sample_stock: 1000 },
  { sku: "DEV-025", name: "Gangajal", hindi_name: "गंगाजल", slug: "gangajal", category_slug: "sacred-water", measurement_unit: "ml", unit_quantity: 1, unit_label: "ml", sample_stock: 2000 },
  { sku: "DEV-026", name: "Saffron", hindi_name: "केसर", slug: "saffron", category_slug: "spices", measurement_unit: "g", unit_quantity: 1, unit_label: "g", sample_stock: 100 },
  { sku: "DEV-027", name: "Panchmeva", hindi_name: "पंचमेवा", slug: "panchmeva", category_slug: "dry-fruits", measurement_unit: "g", unit_quantity: 1, unit_label: "g", sample_stock: 1000 },
  { sku: "DEV-028", name: "Flour Wicks", hindi_name: "आटा बत्ती", slug: "flour-wicks", category_slug: "diyas-lighting", measurement_unit: "pack", unit_quantity: 1, unit_label: "pack", sample_stock: 100 },
  { sku: "DEV-029", name: "Milk", hindi_name: "दूध", slug: "milk", category_slug: "puja-consumables", measurement_unit: "ml", unit_quantity: 1, unit_label: "ml", sample_stock: 2000 },
  { sku: "DEV-030", name: "Matchbox", hindi_name: "माचिस", slug: "matchbox", category_slug: "puja-essentials", measurement_unit: "piece", unit_quantity: 1, unit_label: "piece", sample_stock: 150 },
  { sku: "DEV-031", name: "Water Coconut", hindi_name: "पानी वाला नारियल", slug: "water-coconut", category_slug: "fruits-offerings", measurement_unit: "piece", unit_quantity: 1, unit_label: "piece", sample_stock: 80 },
  { sku: "DEV-032", name: "Sarvaushadhi", hindi_name: "सर्वौषधि", slug: "sarvaushadhi", category_slug: "havan-samagri", measurement_unit: "g", unit_quantity: 1, unit_label: "g", sample_stock: 500 },
  { sku: "DEV-033", name: "Saptamrittika", hindi_name: "सप्तमृत्तिका", slug: "saptamrittika", category_slug: "havan-samagri", measurement_unit: "g", unit_quantity: 1, unit_label: "g", sample_stock: 500 },
  { sku: "DEV-034", name: "Saptadhanya", hindi_name: "सप्तधान्य", slug: "saptadhanya", category_slug: "grains-cereals", measurement_unit: "g", unit_quantity: 1, unit_label: "g", sample_stock: 1000 },
  { sku: "DEV-035", name: "Panchratna", hindi_name: "पंचरत्न", slug: "panchratna", category_slug: "religious-accessories", measurement_unit: "pack", unit_quantity: 1, unit_label: "pack", sample_stock: 60 },
  { sku: "DEV-036", name: "Mustard Seeds", hindi_name: "सरसों", slug: "mustard-seeds", category_slug: "havan-samagri", measurement_unit: "g", unit_quantity: 1, unit_label: "g", sample_stock: 1000 },
];

async function run() {
  // 1. Upsert 14 categories
  const { data: catRows, error: catErr } = await admin
    .from("categories")
    .upsert(
      categories.map((c) => ({ ...c, is_active: true })),
      { onConflict: "slug" }
    )
    .select("id, slug");
  if (catErr) throw new Error(`Categories upsert failed: ${catErr.message}`);

  const catIdBySlug = new Map(catRows.map((r) => [r.slug, r.id]));
  console.log(`Seeded categories: ${catRows.length}`);

  // 2. Upsert 11 puja packages (package_items intentionally left empty!)
  const { data: pkgRows, error: pkgErr } = await admin
    .from("puja_packages")
    .upsert(
      pujaPackages.map((p) => ({
        name: p.name,
        hindi_name: p.hindi_name,
        slug: p.slug,
        puja_type: p.puja_type,
        price_paise: p.price_paise,
        is_featured: p.is_featured,
        is_active: true,
        is_demo_data: true,
      })),
      { onConflict: "slug" }
    )
    .select("id, slug");
  if (pkgErr) throw new Error(`Puja packages upsert failed: ${pkgErr.message}`);
  console.log(`Seeded puja packages: ${pkgRows.length}`);

  // 3. Upsert 36 individual products
  const { data: prodRows, error: prodErr } = await admin
    .from("products")
    .upsert(
      products.map((p) => ({
        sku: p.sku,
        name: p.name,
        hindi_name: p.hindi_name,
        slug: p.slug,
        category_id: catIdBySlug.get(p.category_slug) ?? null,
        measurement_unit: p.measurement_unit,
        unit_quantity: p.unit_quantity,
        unit_label: p.unit_label,
        price_paise: 10000, // Temporary dev placeholder (₹100) — marked is_demo_data = true
        purchase_price_paise: null,
        is_active: true,
        is_sold_individually: true,
        is_demo_data: true,
      })),
      { onConflict: "slug" }
    )
    .select("id, slug");
  if (prodErr) throw new Error(`Products upsert failed: ${prodErr.message}`);
  console.log(`Seeded individual products: ${prodRows.length}`);

  // 4. Initialize sample inventory idempotently (no duplicate stock on re-run)
  const stockBySlug = new Map(products.map((p) => [p.slug, p.sample_stock]));
  let initializedCount = 0;

  for (const prod of prodRows) {
    const sampleStock = stockBySlug.get(prod.slug) ?? 0;
    const idemKey = `seed-initial:${prod.id}`;
    const { data: existingMovement } = await admin
      .from("inventory_movements")
      .select("id")
      .eq("idempotency_key", idemKey)
      .maybeSingle();

    if (!existingMovement && sampleStock > 0) {
      const { error: adjErr } = await admin.rpc("adjust_product_inventory", {
        p_product_id: prod.id,
        p_delta: sampleStock,
        p_reason: "initial_stock",
        p_idempotency_key: idemKey,
      });
      if (adjErr) {
        throw new Error(`Inventory seed failed for ${prod.slug}: ${adjErr.message}`);
      }
      initializedCount += 1;
    }
  }
  console.log(`Initialized dev stock for ${initializedCount} products.`);

  // 5. Verify final table counts (confirming package_items remains 0)
  const [
    { count: cCount },
    { count: pCount },
    { count: pkgCount },
    { count: piCount },
  ] = await Promise.all([
    admin.from("categories").select("id", { count: "exact", head: true }),
    admin.from("products").select("id", { count: "exact", head: true }),
    admin.from("puja_packages").select("id", { count: "exact", head: true }),
    admin.from("package_items").select("id", { count: "exact", head: true }),
  ]);

  console.log(
    `FINAL COUNTS -> categories: ${cCount}, products: ${pCount}, puja_packages: ${pkgCount}, package_items: ${piCount}`
  );
}

run().catch((err) => {
  console.error("SEED FAILED:", err);
  process.exitCode = 1;
});
