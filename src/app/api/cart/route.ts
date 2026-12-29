import { NextResponse } from "next/server";
import { getHydratedCart } from "@/lib/cart-session";

export async function GET() {
  try {
    const cart = await getHydratedCart();
    return NextResponse.json(cart);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to load cart";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
