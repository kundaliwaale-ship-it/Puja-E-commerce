import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type {
  InventoryRecord,
  Json,
  StockAdjustmentInput,
  StockAvailability,
} from "@/types";

export const inventoryService = {
  computeAvailability(record: InventoryRecord): StockAvailability {
    const quantityAvailable = Math.max(
      0,
      record.quantity_on_hand - record.quantity_reserved
    );
    return {
      productId: record.product_id,
      quantityOnHand: record.quantity_on_hand,
      quantityReserved: record.quantity_reserved,
      quantityAvailable,
      isLowStock: quantityAvailable <= record.low_stock_threshold,
      isInStock: quantityAvailable > 0,
    };
  },

  async getProductAvailability(
    productId: string
  ): Promise<StockAvailability | null> {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("inventory")
      .select("*")
      .eq("product_id", productId)
      .maybeSingle();

    if (error) throw new Error(`Failed to fetch inventory: ${error.message}`);
    return data ? this.computeAvailability(data) : null;
  },

  async getPackageAvailability(packageId: string): Promise<number> {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.rpc("get_package_availability", {
      p_package_id: packageId,
    });

    if (error) {
      throw new Error(`Failed to compute package availability: ${error.message}`);
    }
    return data ?? 0;
  },

  async calculateCartRequirements(
    cartId: string
  ): Promise<Array<{ product_id: string; required_qty: number }>> {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.rpc(
      "calculate_cart_product_requirements",
      { p_cart_id: cartId }
    );

    if (error) {
      throw new Error(
        `Failed to calculate cart inventory requirements: ${error.message}`
      );
    }
    return data ?? [];
  },

  async calculateOrderRequirements(
    orderId: string
  ): Promise<Array<{ product_id: string; required_qty: number }>> {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.rpc(
      "calculate_order_product_requirements",
      { p_order_id: orderId }
    );

    if (error) {
      throw new Error(
        `Failed to calculate order inventory requirements: ${error.message}`
      );
    }
    return data ?? [];
  },

  async reserveOrderInventory(
    orderId: string,
    actorUserId?: string
  ): Promise<Json> {
    const admin = createSupabaseAdminClient();
    const { data, error } = await admin.rpc("reserve_order_inventory", {
      p_order_id: orderId,
      p_actor_id: actorUserId ?? null,
    });

    if (error) {
      throw new Error(`Failed to reserve order inventory: ${error.message}`);
    }
    return data;
  },

  async releaseOrderInventory(
    orderId: string,
    actorUserId?: string
  ): Promise<Json> {
    const admin = createSupabaseAdminClient();
    const { data, error } = await admin.rpc("release_order_inventory", {
      p_order_id: orderId,
      p_actor_id: actorUserId ?? null,
    });

    if (error) {
      throw new Error(`Failed to release order inventory: ${error.message}`);
    }
    return data;
  },

  async confirmOrderInventoryDeduction(
    orderId: string,
    actorUserId?: string
  ): Promise<Json> {
    const admin = createSupabaseAdminClient();
    const { data, error } = await admin.rpc(
      "confirm_order_inventory_deduction",
      {
        p_order_id: orderId,
        p_actor_id: actorUserId ?? null,
      }
    );

    if (error) {
      throw new Error(
        `Failed to confirm order inventory deduction: ${error.message}`
      );
    }
    return data;
  },

  async adjustProductInventory(
    input: StockAdjustmentInput & { idempotencyKey?: string }
  ): Promise<InventoryRecord> {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.rpc("adjust_product_inventory", {
      p_product_id: input.productId,
      p_delta: input.delta,
      p_reason: input.reason,
      p_reference_id: input.referenceId ?? null,
      p_idempotency_key: input.idempotencyKey ?? null,
    });

    if (error) {
      throw new Error(`Failed to adjust inventory: ${error.message}`);
    }
    return data;
  },

  async listLowStockItems(): Promise<StockAvailability[]> {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.from("inventory").select("*");

    if (error) throw new Error(`Failed to fetch inventory: ${error.message}`);
    return (data ?? [])
      .map((record) => this.computeAvailability(record))
      .filter((item) => item.isLowStock);
  },
};
