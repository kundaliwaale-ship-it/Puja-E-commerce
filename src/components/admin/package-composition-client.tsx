"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  Input,
} from "@/components/ui";
import type { PackageItem, Product } from "@/types";

interface PackageCompositionClientProps {
  packageId: string;
  initialItems: PackageItem[];
  products: Product[];
}

export function PackageCompositionClient({
  packageId,
  initialItems,
  products,
}: PackageCompositionClientProps) {
  const router = useRouter();
  const [items, setItems] = useState(initialItems);
  const [productId, setProductId] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [measurementUnit, setMeasurementUnit] = useState("unit");
  const [isOptional, setIsOptional] = useState(false);
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const productMap = new Map(products.map((p) => [p.id, p]));

  async function handleSaveItem(e: React.FormEvent) {
    e.preventDefault();
    if (!productId) return;
    setError(null);
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/packages/${packageId}/items`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          quantity: Number(quantity),
          measurementUnit,
          isOptional,
          notes,
        }),
      });
      const data = (await res.json()) as PackageItem & { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Failed to save package item");
        return;
      }
      setItems((prev) => {
        const exists = prev.some((i) => i.product_id === data.product_id);
        return exists
          ? prev.map((i) => (i.product_id === data.product_id ? data : i))
          : [...prev, data];
      });
      setProductId("");
      setQuantity("1");
      setNotes("");
      setIsOptional(false);
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  async function handleRemove(prodId: string) {
    const res = await fetch(
      `/api/admin/packages/${packageId}/items?productId=${encodeURIComponent(prodId)}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      setItems((prev) => prev.filter((i) => i.product_id !== prodId));
      router.refresh();
    }
  }

  return (
    <div className="space-y-6">
      {error ? (
        <div className="rounded-xl bg-danger-soft px-4 py-3 text-sm text-danger">
          {error}
        </div>
      ) : null}

      <Card>
        <CardHeader>
          <h2 className="font-display text-xl font-medium text-foreground">
            Add or Update Component Product
          </h2>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={handleSaveItem}
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
          >
            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <label
                htmlFor="compProd"
                className="text-xs font-medium uppercase tracking-wider text-secondary"
              >
                Product
              </label>
              <select
                id="compProd"
                required
                value={productId}
                onChange={(e) => {
                  setProductId(e.target.value);
                  const prod = productMap.get(e.target.value);
                  if (prod) setMeasurementUnit(prod.measurement_unit || "unit");
                }}
                className="h-10 rounded-lg border border-border bg-card px-3 text-sm focus:border-crimson focus:outline-none"
              >
                <option value="">Select a product...</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.sku})
                  </option>
                ))}
              </select>
            </div>
            <Input
              id="compQty"
              label="Quantity"
              type="number"
              min="1"
              required
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
            />
            <Input
              id="compUnit"
              label="Unit"
              required
              value={measurementUnit}
              onChange={(e) => setMeasurementUnit(e.target.value)}
            />
            <div className="sm:col-span-2 lg:col-span-3">
              <Input
                id="compNotes"
                label="Notes (Optional)"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>
            <div className="flex items-end justify-between gap-3">
              <label className="inline-flex items-center gap-2 text-xs text-secondary pb-2.5">
                <input
                  type="checkbox"
                  checked={isOptional}
                  onChange={(e) => setIsOptional(e.target.checked)}
                />
                Optional
              </label>
              <Button type="submit" size="sm" disabled={saving}>
                <Plus className="h-3.5 w-3.5" />
                Save
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="font-display text-xl font-medium text-foreground">
            Current Package Composition ({items.length})
          </h2>
        </CardHeader>
        <CardContent>
          {items.length === 0 ? (
            <p className="text-sm text-muted">
              No items assigned to this package yet.
            </p>
          ) : (
            <div className="divide-y divide-border/70">
              {items.map((item) => {
                const prod = productMap.get(item.product_id);
                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-4 py-3.5 first:pt-0 last:pb-0"
                  >
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        {prod?.name ?? item.product_id}
                      </p>
                      <p className="text-xs text-muted">
                        {prod?.sku}
                        {item.notes ? ` · ${item.notes}` : ""}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-semibold text-foreground tabular-nums">
                        {item.quantity} × {item.measurement_unit}
                      </span>
                      {item.is_optional ? (
                        <Badge tone="neutral">Optional</Badge>
                      ) : (
                        <Badge tone="crimson">Required</Badge>
                      )}
                      <button
                        type="button"
                        onClick={() => handleRemove(item.product_id)}
                        className="p-1 text-muted hover:text-danger cursor-pointer"
                        aria-label="Remove item"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
