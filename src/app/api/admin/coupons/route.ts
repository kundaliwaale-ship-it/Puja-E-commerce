import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { CouponDiscountType } from "@/types";

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("coupons")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data ?? []);
}

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const body = (await request.json()) as {
    code?: string;
    description?: string;
    discountType?: CouponDiscountType;
    discountValue?: number;
    minOrderInr?: number;
    isActive?: boolean;
  };

  if (
    !body.code?.trim() ||
    !body.discountType ||
    typeof body.discountValue !== "number" ||
    body.discountValue <= 0
  ) {
    return NextResponse.json(
      { error: "Code, discountType, and positive discountValue are required" },
      { status: 400 }
    );
  }

  const value =
    body.discountType === "fixed_paise"
      ? Math.round(body.discountValue * 100)
      : Math.floor(body.discountValue);

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("coupons")
    .insert({
      code: body.code.trim().toUpperCase(),
      description: body.description?.trim() || null,
      discount_type: body.discountType,
      discount_value: value,
      min_order_paise: Math.max(0, Math.round((body.minOrderInr ?? 0) * 100)),
      is_active: body.isActive ?? true,
    })
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json(data, { status: 201 });
}

export async function PATCH(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const body = (await request.json()) as { id?: string; isActive?: boolean };
  if (!body.id || typeof body.isActive !== "boolean") {
    return NextResponse.json({ error: "id and isActive are required" }, { status: 400 });
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("coupons")
    .update({ is_active: body.isActive })
    .eq("id", body.id)
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json(data);
}
