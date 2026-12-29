import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { ProductUpdate } from "@/types";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const body = (await request.json()) as {
    name?: string;
    sku?: string;
    categoryId?: string | null;
    unitLabel?: string;
    priceInr?: number;
    description?: string | null;
    imageUrl?: string | null;
    isActive?: boolean;
    isSoldIndividually?: boolean;
  };

  const patch: ProductUpdate = {};
  if (body.name !== undefined) patch.name = body.name.trim();
  if (body.sku !== undefined) patch.sku = body.sku.trim().toUpperCase();
  if (body.categoryId !== undefined) patch.category_id = body.categoryId || null;
  if (body.unitLabel !== undefined) patch.unit_label = body.unitLabel.trim();
  if (body.priceInr !== undefined) patch.price_paise = Math.max(0, Math.round(body.priceInr * 100));
  if (body.description !== undefined) patch.description = body.description;
  if (body.imageUrl !== undefined) patch.image_url = body.imageUrl || null;
  if (body.isActive !== undefined) patch.is_active = body.isActive;
  if (body.isSoldIndividually !== undefined) {
    patch.is_sold_individually = body.isSoldIndividually;
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("products")
    .update(patch)
    .eq("id", id)
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json(data);
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("products").delete().eq("id", id);

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ deleted: true });
}
