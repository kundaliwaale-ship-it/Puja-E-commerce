import type { CartItemType, Database } from "@/types/database";

export type Cart = Database["public"]["Tables"]["carts"]["Row"];
export type CartItem = Database["public"]["Tables"]["cart_items"]["Row"];

export interface AddToCartInput {
  cartId: string;
  itemType: CartItemType;
  packageId?: string;
  productId?: string;
  parentCartItemId?: string | null;
  quantity: number;
}

export interface CartSummary {
  cartId: string;
  items: CartItem[];
  itemCount: number;
  subtotalPaise: number;
}
