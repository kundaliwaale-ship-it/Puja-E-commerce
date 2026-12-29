"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  Input,
} from "@/components/ui";
import { formatInrFromPaise } from "@/lib/utils";
import type { Coupon, CouponDiscountType } from "@/types";

export function CouponsClient({ initialCoupons }: { initialCoupons: Coupon[] }) {
  const [coupons, setCoupons] = useState(initialCoupons);
  const [code, setCode] = useState("");
  const [discountType, setDiscountType] =
    useState<CouponDiscountType>("percentage");
  const [discountValue, setDiscountValue] = useState("");
  const [minOrderInr, setMinOrderInr] = useState("0");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const res = await fetch("/api/admin/coupons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code,
          discountType,
          discountValue: Number(discountValue),
          minOrderInr: Number(minOrderInr),
          isActive: true,
        }),
      });
      const data = (await res.json()) as Coupon & { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Failed to create coupon");
        return;
      }
      setCoupons((prev) => [data, ...prev]);
      setCode("");
      setDiscountValue("");
      setMinOrderInr("0");
    } finally {
      setSaving(false);
    }
  }

  async function handleToggle(coupon: Coupon) {
    const res = await fetch("/api/admin/coupons", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: coupon.id, isActive: !coupon.is_active }),
    });
    if (res.ok) {
      const updated = (await res.json()) as Coupon;
      setCoupons((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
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
            Create Coupon
          </h2>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={handleCreate}
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5"
          >
            <Input
              id="couponCode"
              label="Code"
              required
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="PUJA10"
            />
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="couponType"
                className="text-xs font-medium uppercase tracking-wider text-secondary"
              >
                Type
              </label>
              <select
                id="couponType"
                value={discountType}
                onChange={(e) =>
                  setDiscountType(e.target.value as CouponDiscountType)
                }
                className="h-10 rounded-lg border border-border bg-card px-3 text-sm focus:border-crimson focus:outline-none"
              >
                <option value="percentage">Percentage (%)</option>
                <option value="fixed_paise">Fixed Amount (INR)</option>
              </select>
            </div>
            <Input
              id="couponVal"
              label="Value"
              type="number"
              min="1"
              required
              value={discountValue}
              onChange={(e) => setDiscountValue(e.target.value)}
            />
            <Input
              id="couponMin"
              label="Min Order (INR)"
              type="number"
              min="0"
              value={minOrderInr}
              onChange={(e) => setMinOrderInr(e.target.value)}
            />
            <div className="flex items-end">
              <Button type="submit" className="w-full" disabled={saving}>
                <Plus className="h-4 w-4" />
                Create
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          {coupons.length === 0 ? (
            <p className="p-8 text-sm text-muted">No coupons created yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-border bg-surface/60 text-[11px] font-semibold uppercase tracking-wider text-muted">
                    <th className="px-5 py-3">Code</th>
                    <th className="px-5 py-3">Discount</th>
                    <th className="px-5 py-3">Min Order</th>
                    <th className="px-5 py-3">Used</th>
                    <th className="px-5 py-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/70">
                  {coupons.map((c) => (
                    <tr key={c.id}>
                      <td className="px-5 py-3 font-mono text-xs font-semibold text-foreground">
                        {c.code}
                      </td>
                      <td className="px-5 py-3 tabular-nums">
                        {c.discount_type === "percentage"
                          ? `${c.discount_value}%`
                          : formatInrFromPaise(c.discount_value)}
                      </td>
                      <td className="px-5 py-3 tabular-nums text-secondary">
                        {formatInrFromPaise(c.min_order_paise)}
                      </td>
                      <td className="px-5 py-3 tabular-nums text-secondary">
                        {c.used_count}
                      </td>
                      <td className="px-5 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleToggle(c)}
                          className="cursor-pointer"
                        >
                          <Badge tone={c.is_active ? "success" : "neutral"}>
                            {c.is_active ? "Active" : "Inactive"}
                          </Badge>
                        </button>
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
