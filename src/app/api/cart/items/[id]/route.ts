import { NextResponse } from "next/server";
import { getHydratedCart, getOrCreateActiveCart } from "@/lib/cart-session";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const { quantity } = (await request.json()) as { quantity: number };
    const { cartId } = await getOrCreateActiveCart({ createIfMissing: false });
    if (!cartId) {
      return NextResponse.json({ error: "Cart not found" }, { status: 404 });
    }

    const admin = createSupabaseAdminClient();
    if (!quantity || quantity < 1) {
      await admin
        .from("cart_items")
        .delete()
        .eq("id", id)
        .eq("cart_id", cartId);
    } else {
      await admin
        .from("cart_items")
        .update({ quantity: Math.floor(quantity) })
        .eq("id", id)
        .eq("cart_id", cartId);
    }

    const hydrated = await getHydratedCart();
    return NextResponse.json(hydrated);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to update cart item";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const { cartId } = await getOrCreateActiveCart({ createIfMissing: false });
    if (!cartId) {
      return NextResponse.json({ error: "Cart not found" }, { status: 404 });
    }

    const admin = createSupabaseAdminClient();
    await admin.from("cart_items").delete().eq("id", id).eq("cart_id", cartId);

    const hydrated = await getHydratedCart();
    return NextResponse.json(hydrated);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to remove cart item";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
