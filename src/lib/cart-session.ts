import { cookies } from "next/headers";
import { randomUUID } from "node:crypto";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { CartItem, Product, PujaPackage } from "@/types";

export const CART_COOKIE_NAME = "samagri_cart_token";

export interface HydratedCartItem extends CartItem {
  title: string;
  slug: string;
  unitPricePaise: number;
  lineTotalPaise: number;
  imageUrl: string | null;
  unitLabel: string | null;
}

export interface HydratedCart {
  cartId: string | null;
  items: HydratedCartItem[];
  itemCount: number;
  subtotalPaise: number;
}

async function resolveCurrentUserId(): Promise<string | null> {
  try {
    const cookieStore = await cookies();
    const hasSupabaseAuthCookie = cookieStore
      .getAll()
      .some((c) => c.name.startsWith("sb-"));
    if (!hasSupabaseAuthCookie) {
      return null;
    }

    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    return user?.id ?? null;
  } catch {
    return null;
  }
}

export async function getOrCreateActiveCart(options?: {
  createIfMissing?: boolean;
}): Promise<{ cartId: string | null; newCookieToken?: string }> {
  const createIfMissing = options?.createIfMissing ?? false;
  const admin = createSupabaseAdminClient();
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get(CART_COOKIE_NAME)?.value ?? null;
  const userId = await resolveCurrentUserId();

  if (userId) {
    const { data: userCart } = await admin
      .from("carts")
      .select("*")
      .eq("user_id", userId)
      .eq("status", "active")
      .maybeSingle();

    if (userCart) {
      // Merge guest session cart items into user cart if a guest cart exists
      if (sessionToken) {
        const { data: guestCart } = await admin
          .from("carts")
          .select("*")
          .eq("session_token", sessionToken)
          .eq("status", "active")
          .maybeSingle();

        if (guestCart && guestCart.id !== userCart.id) {
          await admin
            .from("cart_items")
            .update({ cart_id: userCart.id })
            .eq("cart_id", guestCart.id);
          await admin
            .from("carts")
            .update({ status: "converted" })
            .eq("id", guestCart.id);
        }
      }
      return { cartId: userCart.id };
    }

    if (sessionToken) {
      const { data: guestCart } = await admin
        .from("carts")
        .select("*")
        .eq("session_token", sessionToken)
        .eq("status", "active")
        .maybeSingle();

      if (guestCart) {
        await admin
          .from("carts")
          .update({ user_id: userId })
          .eq("id", guestCart.id);
        return { cartId: guestCart.id };
      }
    }

    if (!createIfMissing) return { cartId: null };

    const { data: created, error } = await admin
      .from("carts")
      .insert({ user_id: userId, status: "active" })
      .select("id")
      .single();

    if (error) throw new Error(`Failed to create user cart: ${error.message}`);
    return { cartId: created.id };
  }

  // Guest visitor flow
  if (sessionToken) {
    const { data: guestCart } = await admin
      .from("carts")
      .select("*")
      .eq("session_token", sessionToken)
      .eq("status", "active")
      .maybeSingle();

    if (guestCart) return { cartId: guestCart.id };
  }

  if (!createIfMissing) return { cartId: null };

  const newToken = randomUUID();
  const { data: created, error } = await admin
    .from("carts")
    .insert({ session_token: newToken, status: "active" })
    .select("id")
    .single();

  if (error) throw new Error(`Failed to create guest cart: ${error.message}`);
  return { cartId: created.id, newCookieToken: newToken };
}

export async function getHydratedCart(): Promise<HydratedCart> {
  const { cartId } = await getOrCreateActiveCart({ createIfMissing: false });
  if (!cartId) {
    return { cartId: null, items: [], itemCount: 0, subtotalPaise: 0 };
  }

  const admin = createSupabaseAdminClient();
  const { data: rawItems, error } = await admin
    .from("cart_items")
    .select("*")
    .eq("cart_id", cartId)
    .order("created_at", { ascending: true });

  if (error) throw new Error(`Failed to fetch cart items: ${error.message}`);
  if (!rawItems || rawItems.length === 0) {
    return { cartId, items: [], itemCount: 0, subtotalPaise: 0 };
  }

  const packageIds = Array.from(
    new Set(rawItems.map((i) => i.package_id).filter(Boolean) as string[])
  );
  const productIds = Array.from(
    new Set(rawItems.map((i) => i.product_id).filter(Boolean) as string[])
  );

  const packageMap = new Map<string, PujaPackage>();
  const productMap = new Map<string, Product>();

  if (packageIds.length > 0) {
    const { data: pkgs } = await admin
      .from("puja_packages")
      .select("*")
      .in("id", packageIds);
    for (const pkg of pkgs ?? []) {
      packageMap.set(pkg.id, pkg);
    }
  }

  if (productIds.length > 0) {
    const { data: prods } = await admin
      .from("products")
      .select("*")
      .in("id", productIds);
    for (const prod of prods ?? []) {
      productMap.set(prod.id, prod);
    }
  }

  const items: HydratedCartItem[] = rawItems.map((item) => {
    if (item.item_type === "package" && item.package_id) {
      const pkg = packageMap.get(item.package_id);
      const unitPrice = pkg?.price_paise ?? 0;
      return {
        ...item,
        title: pkg?.name ?? "Puja Package",
        slug: pkg?.slug ?? "",
        unitPricePaise: unitPrice,
        lineTotalPaise: unitPrice * item.quantity,
        imageUrl: pkg?.image_url ?? null,
        unitLabel: pkg?.puja_type ?? null,
      };
    }

    const prod = item.product_id ? productMap.get(item.product_id) : undefined;
    const unitPrice = prod?.price_paise ?? 0;
    return {
      ...item,
      title: prod?.name ?? "Puja Samagri",
      slug: prod?.slug ?? "",
      unitPricePaise: unitPrice,
      lineTotalPaise: unitPrice * item.quantity,
      imageUrl: prod?.image_url ?? null,
      unitLabel: prod?.unit_label ?? null,
    };
  });

  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
  const subtotalPaise = items.reduce((sum, i) => sum + i.lineTotalPaise, 0);

  return { cartId, items, itemCount, subtotalPaise };
}
