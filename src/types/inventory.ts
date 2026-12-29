import type { Database, InventoryMovementReason } from "@/types/database";

export type InventoryRecord = Database["public"]["Tables"]["inventory"]["Row"];
export type InventoryMovement =
  Database["public"]["Tables"]["inventory_movements"]["Row"];

export interface StockAvailability {
  productId: string;
  quantityOnHand: number;
  quantityReserved: number;
  quantityAvailable: number;
  isLowStock: boolean;
  isInStock: boolean;
}

export interface StockAdjustmentInput {
  productId: string;
  delta: number;
  reason: InventoryMovementReason;
  referenceId?: string;
  actorUserId?: string;
}
