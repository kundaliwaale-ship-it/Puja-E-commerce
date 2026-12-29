import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("puja_packages")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data ?? []);
}

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const body = (await request.json()) as {
    name?: string;
    slug?: string;
    pujaType?: string;
    subtitle?: string;
    description?: string;
    priceInr?: number;
    imageUrl?: string;
    isFeatured?: boolean;
    isActive?: boolean;
  };

  if (
    !body.name?.trim() ||
    !body.slug?.trim() ||
    !body.pujaType?.trim() ||
    typeof body.priceInr !== "number" ||
    body.priceInr < 0
  ) {
    return NextResponse.json(
      { error: "Name, slug, pujaType, and non-negative priceInr are required" },
      { status: 400 }
    );
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("puja_packages")
    .insert({
      name: body.name.trim(),
      slug: body.slug.trim().toLowerCase(),
      puja_type: body.pujaType.trim(),
      subtitle: body.subtitle?.trim() || null,
      description: body.description?.trim() || null,
      price_paise: Math.round(body.priceInr * 100),
      image_url: body.imageUrl?.trim() || null,
      is_featured: body.isFeatured ?? false,
      is_active: body.isActive ?? true,
    })
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json(data, { status: 201 });
}
