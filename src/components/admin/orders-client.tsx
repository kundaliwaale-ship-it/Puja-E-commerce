"use client";

import { useState } from "react";
import { Badge, Card, CardContent } from "@/components/ui";
import { formatInrFromPaise } from "@/lib/utils";
import type { Order, OrderStatus } from "@/types";

const statuses: OrderStatus[] = [
  "pending",
  "confirmed",
  "packed",
  "shipped",
  "delivered",
  "cancelled",
];

export function OrdersClient({ initialOrders }: { initialOrders: Order[] }) {
  const [orders, setOrders] = useState(initialOrders);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleStatusChange(orderId: string, status: OrderStatus) {
    setError(null);
    setBusyId(orderId);
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = (await res.json()) as Order & { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Failed to update order status");
        return;
      }
      setOrders((prev) => prev.map((o) => (o.id === data.id ? data : o)));
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-4">
      {error ? (
        <div className="rounded-xl bg-danger-soft px-4 py-3 text-sm text-danger">
          {error}
        </div>
      ) : null}

      <Card>
        <CardContent className="p-0">
          {orders.length === 0 ? (
            <p className="p-8 text-sm text-muted">No orders yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-border bg-surface/60 text-[11px] font-semibold uppercase tracking-wider text-muted">
                    <th className="px-5 py-3">Order #</th>
                    <th className="px-5 py-3">Date</th>
                    <th className="px-5 py-3">Inventory</th>
                    <th className="px-5 py-3 text-right">Total</th>
                    <th className="px-5 py-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/70">
                  {orders.map((order) => (
                    <tr key={order.id}>
                      <td className="px-5 py-3 font-semibold text-foreground">
                        {order.order_number}
                      </td>
                      <td className="px-5 py-3 text-xs text-secondary">
                        {new Date(order.created_at).toLocaleDateString("en-IN")}
                      </td>
                      <td className="px-5 py-3">
                        <Badge
                          tone={
                            order.inventory_state === "deducted"
                              ? "success"
                              : order.inventory_state === "reserved"
                              ? "saffron"
                              : "neutral"
                          }
                        >
                          {order.inventory_state}
                        </Badge>
                      </td>
                      <td className="px-5 py-3 text-right font-semibold tabular-nums">
                        {formatInrFromPaise(order.total_paise)}
                      </td>
                      <td className="px-5 py-3 text-right">
                        <select
                          value={order.status}
                          disabled={busyId === order.id}
                          onChange={(e) =>
                            handleStatusChange(
                              order.id,
                              e.target.value as OrderStatus
                            )
                          }
                          className="h-8 rounded-lg border border-border bg-card px-2.5 text-xs font-medium text-foreground focus:border-crimson focus:outline-none"
                        >
                          {statuses.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
