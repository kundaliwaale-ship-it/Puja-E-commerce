import type { CartItemType, Database, Json, OrderStatus } from "@/types/database";

export type Order = Database["public"]["Tables"]["orders"]["Row"];
export type OrderItem = Database["public"]["Tables"]["order_items"]["Row"];

export interface ShippingAddress {
  recipientName: string;
  phone: string;
  line1: string;
  line2?: string;
  landmark?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export interface CreateOrderInput {
  userId: string | null;
  shippingAddress: ShippingAddress;
  couponId?: string | null;
  couponCode?: string | null;
  notes?: string;
  items: Array<{
    itemType: CartItemType;
    packageId?: string;
    productId?: string;
    parentOrderItemId?: string | null;
    titleSnapshot: string;
    skuSnapshot?: string | null;
    unitLabelSnapshot?: string | null;
    packageContentsSnapshot?: Json | null;
    unitPricePaise: number;
    quantity: number;
  }>;
}

export interface OrderWithItems extends Order {
  items: OrderItem[];
}

export interface UpdateOrderStatusInput {
  orderId: string;
  status: OrderStatus;
}
