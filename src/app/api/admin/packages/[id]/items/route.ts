import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { id: packageId } = await context.params;
  const body = (await request.json()) as {
    productId?: string;
    quantity?: number;
    measurementUnit?: string;
    isOptional?: boolean;
    notes?: string;
  };

  if (!body.productId || !body.quantity || body.quantity < 1) {
    return NextResponse.json(
      { error: "productId and positive quantity are required" },
      { status: 400 }
    );
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("package_items")
    .upsert(
      {
        package_id: packageId,
        product_id: body.productId,
        quantity: Math.floor(body.quantity),
        measurement_unit: body.measurementUnit?.trim() || "unit",
        is_optional: body.isOptional ?? false,
        notes: body.notes?.trim() || null,
      },
      { onConflict: "package_id,product_id" }
    )
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json(data);
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const { id: packageId } = await context.params;
  const { searchParams } = new URL(request.url);
  const productId = searchParams.get("productId");

  if (!productId) {
    return NextResponse.json({ error: "productId is required" }, { status: 400 });
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("package_items")
    .delete()
    .eq("package_id", packageId)
    .eq("product_id", productId);

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ deleted: true });
}
