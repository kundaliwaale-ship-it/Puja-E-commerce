import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const body = (await request.json()) as {
    productId?: string;
    delta?: number;
    reason?: string;
    lowStockThreshold?: number;
  };

  if (!body.productId) {
    return NextResponse.json({ error: "productId is required" }, { status: 400 });
  }

  const supabase = await createSupabaseServerClient();

  if (typeof body.lowStockThreshold === "number" && body.lowStockThreshold >= 0) {
    const { error: threshErr } = await supabase
      .from("inventory")
      .update({ low_stock_threshold: Math.floor(body.lowStockThreshold) })
      .eq("product_id", body.productId);
    if (threshErr) {
      return NextResponse.json({ error: threshErr.message }, { status: 400 });
    }
  }

  if (typeof body.delta === "number" && body.delta !== 0) {
    const { data, error } = await supabase.rpc("adjust_product_inventory", {
      p_product_id: body.productId,
      p_delta: Math.floor(body.delta),
      p_reason: body.reason || "manual_adjustment",
    });
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    return NextResponse.json(data);
  }

  const { data } = await supabase
    .from("inventory")
    .select("*")
    .eq("product_id", body.productId)
    .single();
  return NextResponse.json(data);
}
