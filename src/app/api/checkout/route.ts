import { NextResponse } from "next/server";
import { getOrCreateActiveCart } from "@/lib/cart-session";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Json, Product, PujaPackage, ShippingAddress } from "@/types";

interface CheckoutBody {
  shippingAddress: ShippingAddress;
  couponCode?: string;
  notes?: string;
  saveAddress?: boolean;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as CheckoutBody;
    const addr = body.shippingAddress;

    if (
      !addr?.recipientName ||
      !addr?.phone ||
      !addr?.line1 ||
      !addr?.city ||
      !addr?.state ||
      !addr?.postalCode
    ) {
      return NextResponse.json(
        { error: "Complete shipping address is required." },
        { status: 400 }
      );
    }

    const { cartId } = await getOrCreateActiveCart({ createIfMissing: false });
    if (!cartId) {
      return NextResponse.json({ error: "Cart is empty." }, { status: 400 });
    }

    const admin = createSupabaseAdminClient();
    const { data: cartItems, error: cartErr } = await admin
      .from("cart_items")
      .select("*")
      .eq("cart_id", cartId)
      .order("created_at", { ascending: true });

    if (cartErr || !cartItems || cartItems.length === 0) {
      return NextResponse.json({ error: "Cart is empty." }, { status: 400 });
    }

    let userId: string | null = null;
    try {
      const supabase = await createSupabaseServerClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      userId = user?.id ?? null;
    } catch {
      userId = null;
    }

    const packageIds = Array.from(
      new Set(cartItems.map((i) => i.package_id).filter(Boolean) as string[])
    );
    const productIds = Array.from(
      new Set(cartItems.map((i) => i.product_id).filter(Boolean) as string[])
    );

    const packageMap = new Map<string, PujaPackage>();
    const productMap = new Map<string, Product>();

    if (packageIds.length > 0) {
      const { data: pkgs } = await admin
        .from("puja_packages")
        .select("*")
        .in("id", packageIds);
      for (const pkg of pkgs ?? []) packageMap.set(pkg.id, pkg);
    }
    if (productIds.length > 0) {
      const { data: prods } = await admin
        .from("products")
        .select("*")
        .in("id", productIds);
      for (const prod of prods ?? []) productMap.set(prod.id, prod);
    }

    // Compute subtotal strictly on the server from authoritative DB prices
    let subtotalPaise = 0;
    const preparedLines = cartItems.map((ci) => {
      if (ci.item_type === "package" && ci.package_id) {
        const pkg = packageMap.get(ci.package_id);
        if (!pkg || !pkg.is_active) {
          throw new Error("A selected puja package is no longer available.");
        }
        const lineTotal = pkg.price_paise * ci.quantity;
        subtotalPaise += lineTotal;
        return {
          cartItemId: ci.id,
          parentCartItemId: ci.parent_cart_item_id,
          item_type: "package" as const,
          package_id: pkg.id,
          product_id: null,
          title_snapshot: pkg.name,
          sku_snapshot: pkg.slug,
          unit_label_snapshot: pkg.puja_type,
          unit_price_paise: pkg.price_paise,
          quantity: ci.quantity,
          line_total_paise: lineTotal,
        };
      }

      const prod = ci.product_id ? productMap.get(ci.product_id) : undefined;
      if (!prod || !prod.is_active) {
        throw new Error("A selected product is no longer available.");
      }
      const lineTotal = prod.price_paise * ci.quantity;
      subtotalPaise += lineTotal;
      return {
        cartItemId: ci.id,
        parentCartItemId: ci.parent_cart_item_id,
        item_type: "product" as const,
        package_id: null,
        product_id: prod.id,
        title_snapshot: prod.name,
        sku_snapshot: prod.sku,
        unit_label_snapshot: prod.unit_label,
        unit_price_paise: prod.price_paise,
        quantity: ci.quantity,
        line_total_paise: lineTotal,
      };
    });

    // Optional coupon validation
    let discountPaise = 0;
    let couponId: string | null = null;
    let couponCode: string | null = null;

    if (body.couponCode?.trim()) {
      const normalized = body.couponCode.trim().toUpperCase();
      const { data: coupon } = await admin
        .from("coupons")
        .select("*")
        .eq("code", normalized)
        .eq("is_active", true)
        .maybeSingle();

      if (!coupon) {
        return NextResponse.json(
          { error: "Invalid or inactive coupon code." },
          { status: 400 }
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
      if (subtotalPaise < coupon.min_order_paise) {
        return NextResponse.json(
          { error: "Order total does not meet the coupon minimum." },
          { status: 400 }
        );
      }
      couponId = coupon.id;
      couponCode = coupon.code;
      if (coupon.discount_type === "percentage") {
        discountPaise = Math.floor((subtotalPaise * coupon.discount_value) / 100);
        if (coupon.max_discount_paise !== null) {
          discountPaise = Math.min(discountPaise, coupon.max_discount_paise);
        }
      } else {
        discountPaise = Math.min(subtotalPaise, coupon.discount_value);
      }
    }

    const totalPaise = Math.max(0, subtotalPaise - discountPaise);
    const orderNumber = `ORD-${Date.now().toString(36).toUpperCase()}`;

    const { data: order, error: orderErr } = await admin
      .from("orders")
      .insert({
        order_number: orderNumber,
        user_id: userId,
        status: "pending",
        currency: "INR",
        subtotal_paise: subtotalPaise,
        shipping_paise: 0,
        discount_paise: discountPaise,
        total_paise: totalPaise,
        coupon_id: couponId,
        coupon_code: couponCode,
        shipping_address: addr as unknown as Json,
        notes: body.notes ?? null,
      })
      .select("*")
      .single();

    if (orderErr) throw new Error(orderErr.message);

    // Insert top-level items first to preserve parent_order_item_id links
    const cartToOrderItemId = new Map<string, string>();
    const topLevelLines = preparedLines.filter((l) => !l.parentCartItemId);
    const childLines = preparedLines.filter((l) => l.parentCartItemId);

    for (const line of topLevelLines) {
      const { data: inserted, error } = await admin
        .from("order_items")
        .insert({
          order_id: order.id,
          item_type: line.item_type,
          package_id: line.package_id,
          product_id: line.product_id,
          title_snapshot: line.title_snapshot,
          sku_snapshot: line.sku_snapshot,
          unit_label_snapshot: line.unit_label_snapshot,
          unit_price_paise: line.unit_price_paise,
          quantity: line.quantity,
          line_total_paise: line.line_total_paise,
        })
        .select("id")
        .single();
      if (error) throw new Error(error.message);
      cartToOrderItemId.set(line.cartItemId, inserted.id);
    }

    for (const line of childLines) {
      const parentOrderItemId = line.parentCartItemId
        ? cartToOrderItemId.get(line.parentCartItemId) ?? null
        : null;
      const { error } = await admin.from("order_items").insert({
        order_id: order.id,
        item_type: line.item_type,
        package_id: line.package_id,
        product_id: line.product_id,
        parent_order_item_id: parentOrderItemId,
        title_snapshot: line.title_snapshot,
        sku_snapshot: line.sku_snapshot,
        unit_label_snapshot: line.unit_label_snapshot,
        unit_price_paise: line.unit_price_paise,
        quantity: line.quantity,
        line_total_paise: line.line_total_paise,
      });
      if (error) throw new Error(error.message);
    }

    // Atomically reserve inventory using PostgreSQL inventory engine
    const { error: reserveErr } = await admin.rpc("reserve_order_inventory", {
      p_order_id: order.id,
      p_actor_id: userId,
    });

    if (reserveErr) {
      await admin.from("orders").delete().eq("id", order.id);
      return NextResponse.json(
        { error: reserveErr.message },
        { status: 409 }
      );
    }

    // Create pending Razorpay payment record
    await admin.from("payments").insert({
      order_id: order.id,
      provider: "razorpay",
      amount_paise: totalPaise,
      currency: "INR",
      status: "pending",
    });

    // Optionally save shipping address to customer account
    if (body.saveAddress && userId) {
      await admin.from("addresses").insert({
        user_id: userId,
        recipient_name: addr.recipientName,
        phone: addr.phone,
        line1: addr.line1,
        line2: addr.line2 ?? null,
        landmark: addr.landmark ?? null,
        city: addr.city,
        state: addr.state,
        postal_code: addr.postalCode,
        country: addr.country || "India",
      });
    }

    // Mark cart converted
    await admin
      .from("carts")
      .update({ status: "converted" })
      .eq("id", cartId);

    return NextResponse.json({
      orderId: order.id,
      orderNumber: order.order_number,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Checkout failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
