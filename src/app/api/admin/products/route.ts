import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data ?? []);
}

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const body = (await request.json()) as {
    sku?: string;
    name?: string;
    slug?: string;
    categoryId?: string | null;
    description?: string;
    unitLabel?: string;
    unitQuantity?: number;
    measurementUnit?: string;
    priceInr?: number;
    imageUrl?: string;
    isSoldIndividually?: boolean;
    isActive?: boolean;
  };

  if (
    !body.sku?.trim() ||
    !body.name?.trim() ||
    !body.slug?.trim() ||
    typeof body.priceInr !== "number" ||
    body.priceInr < 0
  ) {
    return NextResponse.json(
      { error: "SKU, name, slug, and non-negative priceInr are required" },
      { status: 400 }
    );
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("products")
    .insert({
      sku: body.sku.trim().toUpperCase(),
      name: body.name.trim(),
      slug: body.slug.trim().toLowerCase(),
      category_id: body.categoryId || null,
      description: body.description?.trim() || null,
      unit_label: body.unitLabel?.trim() || "1 unit",
      unit_quantity: body.unitQuantity && body.unitQuantity > 0 ? body.unitQuantity : 1,
      measurement_unit: body.measurementUnit?.trim() || "unit",
      price_paise: Math.round(body.priceInr * 100),
      image_url: body.imageUrl?.trim() || null,
      is_sold_individually: body.isSoldIndividually ?? true,
      is_active: body.isActive ?? true,
    })
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json(data, { status: 201 });
}
