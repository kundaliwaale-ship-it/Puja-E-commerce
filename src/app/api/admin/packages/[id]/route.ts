import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { PujaPackageUpdate } from "@/types";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const body = (await request.json()) as {
    name?: string;
    pujaType?: string;
    subtitle?: string | null;
    description?: string | null;
    priceInr?: number;
    imageUrl?: string | null;
    isActive?: boolean;
    isFeatured?: boolean;
  };

  const patch: PujaPackageUpdate = {};
  if (body.name !== undefined) patch.name = body.name.trim();
  if (body.pujaType !== undefined) patch.puja_type = body.pujaType.trim();
  if (body.subtitle !== undefined) patch.subtitle = body.subtitle;
  if (body.description !== undefined) patch.description = body.description;
  if (body.priceInr !== undefined) patch.price_paise = Math.max(0, Math.round(body.priceInr * 100));
  if (body.imageUrl !== undefined) patch.image_url = body.imageUrl || null;
  if (body.isActive !== undefined) patch.is_active = body.isActive;
  if (body.isFeatured !== undefined) patch.is_featured = body.isFeatured;

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("puja_packages")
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
  const { error } = await supabase.from("puja_packages").delete().eq("id", id);

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ deleted: true });
}
