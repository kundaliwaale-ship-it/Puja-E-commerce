import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Order, OrderItem, UpdateOrderStatusInput } from "@/types";

export const orderService = {
  async listUserOrders(userId: string): Promise<Order[]> {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) throw new Error(`Failed to fetch orders: ${error.message}`);
    return data ?? [];
  },

  async listAllOrders(): Promise<Order[]> {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw new Error(`Failed to fetch all orders: ${error.message}`);
    return data ?? [];
  },

  async getOrderItems(orderId: string): Promise<OrderItem[]> {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("order_items")
      .select("*")
      .eq("order_id", orderId);

    if (error) throw new Error(`Failed to fetch order items: ${error.message}`);
    return data ?? [];
  },

  async updateOrderStatus(input: UpdateOrderStatusInput): Promise<Order> {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("orders")
      .update({ status: input.status })
      .eq("id", input.orderId)
      .select("*")
      .single();

    if (error) throw new Error(`Failed to update order status: ${error.message}`);
    return data;
  },
};
