import { NextResponse } from "next/server";
import {
  CART_COOKIE_NAME,
  getHydratedCart,
  getOrCreateActiveCart,
} from "@/lib/cart-session";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

interface AddCartPayload {
  itemType: "package" | "product";
  packageId?: string;
  productId?: string;
  quantity?: number;
  extras?: Array<{ productId: string; quantity: number }>;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as AddCartPayload;
    const quantity = Math.max(1, Math.floor(body.quantity ?? 1));

    if (body.itemType !== "package" && body.itemType !== "product") {
      return NextResponse.json({ error: "Invalid itemType" }, { status: 400 });
    }
    if (body.itemType === "package" && !body.packageId) {
      return NextResponse.json({ error: "packageId is required" }, { status: 400 });
    }
    if (body.itemType === "product" && !body.productId) {
      return NextResponse.json({ error: "productId is required" }, { status: 400 });
    }

    const { cartId, newCookieToken } = await getOrCreateActiveCart({
      createIfMissing: true,
    });
    if (!cartId) {
      return NextResponse.json(
        { error: "Unable to initialize cart" },
        { status: 500 }
      );
    }

    const admin = createSupabaseAdminClient();

    if (body.itemType === "package" && body.packageId) {
      // Check if this package already exists in cart (without extras, or create a new line if extras are attached)
      const hasExtras = Array.isArray(body.extras) && body.extras.length > 0;
      let parentCartItemId: string;

      if (!hasExtras) {
        const { data: existingPkg } = await admin
          .from("cart_items")
          .select("*")
          .eq("cart_id", cartId)
          .eq("item_type", "package")
          .eq("package_id", body.packageId)
          .maybeSingle();

        if (existingPkg) {
          await admin
            .from("cart_items")
            .update({ quantity: existingPkg.quantity + quantity })
            .eq("id", existingPkg.id);
          parentCartItemId = existingPkg.id;
        } else {
          const { data: inserted, error } = await admin
            .from("cart_items")
            .insert({
              cart_id: cartId,
              item_type: "package",
              package_id: body.packageId,
              quantity,
            })
            .select("id")
            .single();
          if (error) throw new Error(error.message);
          parentCartItemId = inserted.id;
        }
      } else {
        const { data: inserted, error } = await admin
          .from("cart_items")
          .insert({
            cart_id: cartId,
            item_type: "package",
            package_id: body.packageId,
            quantity,
          })
          .select("id")
          .single();
        if (error) throw new Error(error.message);
        parentCartItemId = inserted.id;

        const extraRows = body.extras!
          .filter((e) => e.productId && e.quantity > 0)
          .map((e) => ({
            cart_id: cartId,
            item_type: "product" as const,
            product_id: e.productId,
            parent_cart_item_id: parentCartItemId,
            quantity: Math.floor(e.quantity),
          }));

        if (extraRows.length > 0) {
          const { error: extraErr } = await admin
            .from("cart_items")
            .insert(extraRows);
          if (extraErr) throw new Error(extraErr.message);
        }
      }
    } else if (body.itemType === "product" && body.productId) {
      const { data: existingProd } = await admin
        .from("cart_items")
        .select("*")
        .eq("cart_id", cartId)
        .eq("item_type", "product")
        .eq("product_id", body.productId)
        .is("parent_cart_item_id", null)
        .maybeSingle();

      if (existingProd) {
        await admin
          .from("cart_items")
          .update({ quantity: existingProd.quantity + quantity })
          .eq("id", existingProd.id);
      } else {
        const { error } = await admin.from("cart_items").insert({
          cart_id: cartId,
          item_type: "product",
          product_id: body.productId,
          quantity,
        });
        if (error) throw new Error(error.message);
      }
    }

    const hydrated = await getHydratedCart();
    const response = NextResponse.json(hydrated);

    if (newCookieToken) {
      response.cookies.set(CART_COOKIE_NAME, newCookieToken, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 30,
      });
    }

    return response;
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to update cart";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
