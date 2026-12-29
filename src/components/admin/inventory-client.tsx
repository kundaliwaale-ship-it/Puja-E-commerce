"use client";

import { useState } from "react";
import { Badge, Button, Card, CardContent } from "@/components/ui";
import type { InventoryRecord, Product } from "@/types";

interface InventoryRow extends InventoryRecord {
  product?: Product;
}

export function InventoryClient({
  initialRows,
}: {
  initialRows: InventoryRow[];
}) {
  const [rows, setRows] = useState(initialRows);
  const [deltas, setDeltas] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleAdjust(productId: string) {
    const raw = deltas[productId];
    const delta = Number(raw);
    if (!Number.isFinite(delta) || delta === 0) return;

    setError(null);
    setBusyId(productId);
    try {
      const res = await fetch("/api/admin/inventory/adjust", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          delta,
          reason: delta > 0 ? "restock" : "manual_adjustment",
        }),
      });
      const data = (await res.json()) as InventoryRecord & { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Failed to adjust inventory");
        return;
      }
      setRows((prev) =>
        prev.map((r) =>
          r.product_id === productId
            ? {
                ...r,
                quantity_on_hand: data.quantity_on_hand,
                quantity_reserved: data.quantity_reserved,
                low_stock_threshold: data.low_stock_threshold,
              }
            : r
        )
      );
      setDeltas((prev) => ({ ...prev, [productId]: "" }));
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
          {rows.length === 0 ? (
            <p className="p-8 text-sm text-muted">
              No inventory records yet. Create products first.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-border bg-surface/60 text-[11px] font-semibold uppercase tracking-wider text-muted">
                    <th className="px-5 py-3">SKU</th>
                    <th className="px-5 py-3">Product</th>
                    <th className="px-5 py-3 text-right">On Hand</th>
                    <th className="px-5 py-3 text-right">Reserved</th>
                    <th className="px-5 py-3 text-right">Available</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3 text-right">Adjust (+/-)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/70">
                  {rows.map((row) => {
                    const available = Math.max(
                      0,
                      row.quantity_on_hand - row.quantity_reserved
                    );
                    const isLow = available <= row.low_stock_threshold;
                    return (
                      <tr key={row.product_id}>
                        <td className="px-5 py-3 font-mono text-xs text-secondary">
                          {row.product?.sku ?? "—"}
                        </td>
                        <td className="px-5 py-3 font-medium text-foreground">
                          {row.product?.name ?? row.product_id}
                        </td>
                        <td className="px-5 py-3 text-right tabular-nums">
                          {row.quantity_on_hand}
                        </td>
                        <td className="px-5 py-3 text-right tabular-nums text-secondary">
                          {row.quantity_reserved}
                        </td>
                        <td className="px-5 py-3 text-right font-semibold tabular-nums">
                          {available}
                        </td>
                        <td className="px-5 py-3">
                          <Badge
                            tone={
                              available === 0
                                ? "danger"
                                : isLow
                                ? "warning"
                                : "success"
                            }
                          >
                            {available === 0
                              ? "Out of Stock"
                              : isLow
                              ? "Low Stock"
                              : "Healthy"}
                          </Badge>
                        </td>
                        <td className="px-5 py-3">
                          <div className="flex items-center justify-end gap-2">
                            <input
                              type="number"
                              value={deltas[row.product_id] ?? ""}
                              onChange={(e) =>
                                setDeltas((prev) => ({
                                  ...prev,
                                  [row.product_id]: e.target.value,
                                }))
                              }
                              placeholder="+10 / -2"
                              className="h-8 w-24 rounded-lg border border-border bg-card px-2.5 text-right text-xs tabular-nums focus:border-crimson focus:outline-none"
                            />
                            <Button
                              size="sm"
                              variant="outline"
                              disabled={busyId === row.product_id}
                              onClick={() => handleAdjust(row.product_id)}
                            >
                              Apply
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
