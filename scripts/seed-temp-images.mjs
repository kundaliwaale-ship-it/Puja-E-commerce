import assert from "node:assert/strict";
import { createClient } from "@supabase/supabase-js";

const url = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").trim();
const serviceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY ?? "").trim();

assert.ok(url && serviceKey, "Missing Supabase env vars in .env.local");

const admin = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

// All URLs verified HTTP 200 (image/jpeg) from Pexels CDN — temporary preview images only.
const IMG = {
  diwaliPuja:
    "https://images.pexels.com/photos/34420001/pexels-photo-34420001/free-photo-of-traditional-diwali-puja-setup-in-lucknow.jpeg?auto=compress&cs=tinysrgb&w=600",
  ganeshPuja:
    "https://images.pexels.com/photos/37116936/pexels-photo-37116936/free-photo-of-traditional-hindu-ganesh-puja-setup-with-offerings.jpeg?auto=compress&cs=tinysrgb&w=600",
  diyaLights:
    "https://images.pexels.com/photos/10182772/pexels-photo-10182772.jpeg?auto=compress&cs=tinysrgb&w=600",
  pujaAltar:
    "https://images.pexels.com/photos/40971272/pexels-photo-40971272/free-photo-of-vibrant-hindu-puja-altar-with-offerings.jpeg?auto=compress&cs=tinysrgb&w=600",
  lakshmiGanesh:
    "https://images.pexels.com/photos/8102378/pexels-photo-8102378.jpeg?auto=compress&cs=tinysrgb&w=600",
  assortedSpices:
    "https://images.pexels.com/photos/32281630/pexels-photo-32281630/free-photo-of-assorted-spices-in-black-bowls-flat-lay.jpeg?auto=compress&cs=tinysrgb&w=600",
  turmericSpices:
    "https://images.pexels.com/photos/6220709/pexels-photo-6220709.jpeg?auto=compress&cs=tinysrgb&w=600",
  incenseBowl:
    "https://images.pexels.com/photos/40382314/pexels-photo-40382314/free-photo-of-serene-outdoor-incense-bowl-with-smoky-scents.jpeg?auto=compress&cs=tinysrgb&w=600",
  coconut:
    "https://images.pexels.com/photos/34925375/pexels-photo-34925375/free-photo-of-freshly-split-coconut-in-vibrant-outdoor-setting.jpeg?auto=compress&cs=tinysrgb&w=600",
  flowers:
    "https://images.pexels.com/photos/8920389/pexels-photo-8920389.jpeg?auto=compress&cs=tinysrgb&w=600",
};

const packageImages = {
  "satyanarayan-puja": IMG.pujaAltar,
  "bhoomi-pujan": IMG.diwaliPuja,
  "griha-pravesh-havan": IMG.diyaLights,
  "durga-puja": IMG.flowers,
  "vivah-puja": IMG.pujaAltar,
  "sunderkand-puja": IMG.diyaLights,
  "lakshmi-puja": IMG.lakshmiGanesh,
  "rudrabhishek-puja": IMG.incenseBowl,
  "tilak-puja": IMG.diwaliPuja,
  "dhwaja-puja": IMG.flowers,
  "ganesh-puja": IMG.ganeshPuja,
};

const categoryFallbackImages = {
  "puja-essentials": IMG.turmericSpices,
  "sacred-threads": IMG.pujaAltar,
  "incense-dhoop": IMG.incenseBowl,
  "diyas-lighting": IMG.diyaLights,
  "puja-consumables": IMG.assortedSpices,
  "grains-cereals": IMG.assortedSpices,
  spices: IMG.turmericSpices,
  "dry-fruits": IMG.assortedSpices,
  "havan-samagri": IMG.incenseBowl,
  "puja-utensils": IMG.diwaliPuja,
  "clothing-vastra": IMG.flowers,
  "fruits-offerings": IMG.coconut,
  "sacred-water": IMG.pujaAltar,
  "religious-accessories": IMG.lakshmiGanesh,
};

async function run() {
  // Update all 11 puja packages
  for (const [slug, image_url] of Object.entries(packageImages)) {
    const { error } = await admin
      .from("puja_packages")
      .update({ image_url })
      .eq("slug", slug);
    if (error) throw new Error(`Failed package ${slug}: ${error.message}`);
  }
  console.log(`Updated ${Object.keys(packageImages).length} puja package images.`);

  // Update categories & products cleanly
  const { data: categories } = await admin
    .from("categories")
    .select("id, slug");
  const catSlugById = new Map((categories ?? []).map((c) => [c.id, c.slug]));

  for (const cat of categories ?? []) {
    const image_url = categoryFallbackImages[cat.slug] ?? IMG.pujaAltar;
    await admin.from("categories").update({ image_url }).eq("id", cat.id);
  }

  const { data: products } = await admin
    .from("products")
    .select("id, slug, category_id");

  for (const prod of products ?? []) {
    const catSlug = prod.category_id ? catSlugById.get(prod.category_id) : undefined;
    let image_url = (catSlug && categoryFallbackImages[catSlug]) || IMG.assortedSpices;
    if (prod.slug === "water-coconut") image_url = IMG.coconut;
    if (prod.slug === "incense-sticks" || prod.slug === "camphor") image_url = IMG.incenseBowl;
    if (prod.slug === "clay-diya" || prod.slug === "cotton-wicks" || prod.slug === "flour-wicks") {
      image_url = IMG.diyaLights;
    }
    if (prod.slug === "whole-turmeric" || prod.slug === "saffron" || prod.slug === "roli" || prod.slug === "sindoor") {
      image_url = IMG.turmericSpices;
    }
    await admin.from("products").update({ image_url }).eq("id", prod.id);
  }
  console.log(`Updated ${(products ?? []).length} product images and ${(categories ?? []).length} category images.`);
}

run().catch((err) => {
  console.error("IMAGE SEED FAILED:", err);
  process.exitCode = 1;
});
