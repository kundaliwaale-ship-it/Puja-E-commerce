import { NextResponse } from "next/server";
import { getHydratedCart } from "@/lib/cart-session";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { code?: string };
    const normalized = (body.code ?? "").trim().toUpperCase();

    if (!normalized) {
      return NextResponse.json(
        { error: "Enter a coupon code." },
        { status: 400 }
      );
    }

    const cart = await getHydratedCart();
    if (cart.subtotalPaise <= 0) {
      return NextResponse.json(
        { error: "Add items to your cart before applying a coupon." },
        { status: 400 }
      );
    }

    const admin = createSupabaseAdminClient();
    const { data: coupon } = await admin
      .from("coupons")
      .select("*")
      .eq("code", normalized)
      .eq("is_active", true)
      .maybeSingle();

    if (!coupon) {
      return NextResponse.json(
        { error: "Invalid or inactive coupon code." },
        { status: 404 }
      );
    }

    const now = Date.now();
    if (coupon.starts_at && new Date(coupon.starts_at).getTime() > now) {
      return NextResponse.json(
        { error: "This coupon is not active yet." },
        { status: 400 }
      );
    }
    if (coupon.expires_at && new Date(coupon.expires_at).getTime() < now) {
      return NextResponse.json(
        { error: "This coupon has expired." },
        { status: 400 }
      );
    }
    if (
      coupon.usage_limit !== null &&
      coupon.used_count >= coupon.usage_limit
    ) {
      return NextResponse.json(
        { error: "This coupon has reached its usage limit." },
        { status: 400 }
      );
    }
    if (cart.subtotalPaise < coupon.min_order_paise) {
      return NextResponse.json(
        {
          error: `Minimum order of ₹${Math.ceil(coupon.min_order_paise / 100)} required.`,
        },
        { status: 400 }
      );
    }

    let discountPaise =
      coupon.discount_type === "percentage"
        ? Math.floor((cart.subtotalPaise * coupon.discount_value) / 100)
        : Math.min(cart.subtotalPaise, coupon.discount_value);

    if (
      coupon.discount_type === "percentage" &&
      coupon.max_discount_paise !== null
    ) {
      discountPaise = Math.min(discountPaise, coupon.max_discount_paise);
    }

    return NextResponse.json({
      code: coupon.code,
      description: coupon.description,
      discountPaise,
      subtotalPaise: cart.subtotalPaise,
      totalPaise: Math.max(0, cart.subtotalPaise - discountPaise),
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Unable to validate coupon.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
