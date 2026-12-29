import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { AddToCartInput, Cart, CartItem } from "@/types";

export const cartService = {
  async getOrCreateUserCart(userId: string): Promise<Cart> {
    const supabase = await createSupabaseServerClient();
    const { data: existing, error: fetchError } = await supabase
      .from("carts")
      .select("*")
      .eq("user_id", userId)
      .eq("status", "active")
      .maybeSingle();

    if (fetchError) {
      throw new Error(`Failed to fetch cart: ${fetchError.message}`);
    }
    if (existing) return existing;

    const { data: created, error: createError } = await supabase
      .from("carts")
      .insert({ user_id: userId, status: "active" })
      .select("*")
      .single();

    if (createError) {
      throw new Error(`Failed to create cart: ${createError.message}`);
    }
    return created;
  },

  async listCartItems(cartId: string): Promise<CartItem[]> {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("cart_items")
      .select("*")
      .eq("cart_id", cartId)
      .order("created_at", { ascending: true });

    if (error) throw new Error(`Failed to fetch cart items: ${error.message}`);
    return data ?? [];
  },

  async addItem(input: AddToCartInput): Promise<CartItem> {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("cart_items")
      .insert({
        cart_id: input.cartId,
        item_type: input.itemType,
        package_id: input.itemType === "package" ? input.packageId ?? null : null,
        product_id: input.itemType === "product" ? input.productId ?? null : null,
        parent_cart_item_id:
          input.itemType === "product" ? input.parentCartItemId ?? null : null,
        quantity: input.quantity,
      })
      .select("*")
      .single();

    if (error) throw new Error(`Failed to add cart item: ${error.message}`);
    return data;
  },

  async removeItem(cartItemId: string): Promise<void> {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase
      .from("cart_items")
      .delete()
      .eq("id", cartItemId);

    if (error) throw new Error(`Failed to remove cart item: ${error.message}`);
  },
};
