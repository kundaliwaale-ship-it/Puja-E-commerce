"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  Check,
  ChevronDown,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  X,
} from "lucide-react";
import { Badge, Button } from "@/components/ui";
import { useCart } from "@/components/storefront/cart-provider";
import { formatInrFromPaise } from "@/lib/utils";
import type { Product, PujaPackage } from "@/types";

interface PackageDetailClientProps {
  pkg: PujaPackage;
  availableCount: number;
  extraProducts: Product[];
}

export function PackageDetailClient({
  pkg,
  availableCount,
  extraProducts,
}: PackageDetailClientProps) {
  const router = useRouter();
  const { addToCart, isMutating } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [selectedExtras, setSelectedExtras] = useState<Record<string, number>>(
    {}
  );
  const [extrasOpen, setExtrasOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [added, setAdded] = useState(false);

  const inStock = availableCount > 0;

  function toggleExtra(productId: string) {
    setSelectedExtras((prev) => {
      if (prev[productId]) {
        const next = { ...prev };
        delete next[productId];
        return next;
      }
      return { ...prev, [productId]: 1 };
    });
  }

  function adjustExtraQty(productId: string, delta: number) {
    setSelectedExtras((prev) => {
      const nextQty = (prev[productId] ?? 0) + delta;
      if (nextQty <= 0) {
        const next = { ...prev };
        delete next[productId];
        return next;
      }
      return { ...prev, [productId]: nextQty };
    });
  }

  const filteredExtras = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return extraProducts;
    return extraProducts.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.hindi_name?.toLowerCase().includes(q) ?? false)
    );
  }, [extraProducts, search]);

  const selectedEntries = useMemo(
    () =>
      extraProducts
        .filter((p) => (selectedExtras[p.id] ?? 0) > 0)
        .map((p) => ({ product: p, qty: selectedExtras[p.id] })),
    [extraProducts, selectedExtras]
  );

  const extrasTotalPaise = selectedEntries.reduce(
    (sum, entry) => sum + entry.product.price_paise * entry.qty,
    0
  );

  const combinedTotalPaise = pkg.price_paise * quantity + extrasTotalPaise;

  async function handleAddPackage() {
    const extras = selectedEntries.map((entry) => ({
      productId: entry.product.id,
      quantity: entry.qty,
    }));

    await addToCart({
      itemType: "package",
      packageId: pkg.id,
      quantity,
      extras,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-2xl font-semibold tabular-nums text-foreground">
          {formatInrFromPaise(pkg.price_paise)}
        </span>
        <Badge tone={inStock ? "success" : "danger"}>
          {inStock
            ? `${availableCount} kits available`
            : "Currently out of stock"}
        </Badge>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-3">
          <span className="text-xs font-medium uppercase tracking-wider text-secondary">
            Package Qty
          </span>
          <div className="inline-flex items-center rounded-full border border-border bg-card">
            <button
              type="button"
              className="p-2 text-secondary hover:text-foreground disabled:opacity-40 cursor-pointer"
              disabled={quantity <= 1}
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              aria-label="Decrease quantity"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="min-w-8 text-center text-sm font-medium tabular-nums">
              {quantity}
            </span>
            <button
              type="button"
              className="p-2 text-secondary hover:text-foreground disabled:opacity-40 cursor-pointer"
              disabled={!inStock || quantity >= availableCount}
              onClick={() =>
                setQuantity((q) => Math.min(availableCount, q + 1))
              }
              aria-label="Increase quantity"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Compact Collapsible Extra Samagri Selector */}
      {extraProducts.length > 0 ? (
        <div className="rounded-2xl border border-border bg-elevated">
          <div className="flex items-center justify-between gap-2 px-4 py-3">
            <button
              type="button"
              onClick={() => setExtrasOpen((open) => !open)}
              className="flex flex-1 items-center justify-between gap-3 text-left cursor-pointer"
              aria-expanded={extrasOpen}
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-[0.14em] text-foreground">
                  Add Extra Samagri (Optional)
                </span>
                {selectedEntries.length > 0 ? (
                  <Badge tone="crimson">
                    {selectedEntries.length} selected · +
                    {formatInrFromPaise(extrasTotalPaise)}
                  </Badge>
                ) : (
                  <span className="text-[11px] text-muted">
                    {extraProducts.length} items available
                  </span>
                )}
              </div>
              <ChevronDown
                className={`h-4 w-4 shrink-0 text-secondary transition-transform ${
                  extrasOpen ? "rotate-180 text-crimson" : ""
                }`}
              />
            </button>
            <Link
              href="/products"
              className="hidden shrink-0 border-l border-border pl-3 text-[11px] font-semibold text-crimson hover:underline sm:inline"
            >
              Browse all →
            </Link>
          </div>

          {/* Selected extras summary chips (always visible when selected) */}
          {selectedEntries.length > 0 ? (
            <div className="flex flex-wrap gap-1.5 border-t border-border/70 px-4 py-2.5">
              {selectedEntries.map(({ product, qty }) => (
                <span
                  key={product.id}
                  className="inline-flex items-center gap-1.5 rounded-full border border-crimson/25 bg-crimson-soft/70 px-2.5 py-1 text-[11px] font-medium text-crimson"
                >
                  {product.name} × {qty}
                  <button
                    type="button"
                    onClick={() => toggleExtra(product.id)}
                    className="hover:opacity-70 cursor-pointer"
                    aria-label={`Remove ${product.name}`}
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          ) : null}

          {/* Expandable searchable short-card grid */}
          {extrasOpen ? (
            <div className="space-y-3 border-t border-border p-3.5">
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Filter extra samagri by name..."
                  className="h-9 w-full rounded-full border border-border bg-card pl-8 pr-3 text-xs text-foreground placeholder:text-muted focus:border-crimson focus:outline-none"
                />
              </div>

              <div className="grid max-h-64 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
                {filteredExtras.map((prod) => {
                  const qty = selectedExtras[prod.id] ?? 0;
                  return (
                    <div
                      key={prod.id}
                      className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 transition-colors ${
                        qty > 0
                          ? "border-crimson/40 bg-crimson-soft/30"
                          : "border-border bg-card"
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-foreground">
                          {prod.name}
                        </p>
                        <p className="text-[11px] text-muted tabular-nums">
                          {prod.unit_label} ·{" "}
                          {formatInrFromPaise(prod.price_paise)}
                        </p>
                      </div>

                      {qty === 0 ? (
                        <button
                          type="button"
                          onClick={() => toggleExtra(prod.id)}
                          className="inline-flex h-7 shrink-0 items-center gap-1 rounded-full border border-border bg-card px-2.5 text-[11px] font-medium text-foreground hover:border-crimson/40 hover:text-crimson cursor-pointer"
                        >
                          <Plus className="h-3 w-3" />
                          Add
                        </button>
                      ) : (
                        <div className="inline-flex h-7 shrink-0 items-center rounded-full border border-crimson/30 bg-card">
                          <button
                            type="button"
                            className="px-1.5 text-secondary hover:text-foreground cursor-pointer"
                            onClick={() => adjustExtraQty(prod.id, -1)}
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="min-w-5 text-center text-[11px] font-semibold tabular-nums">
                            {qty}
                          </span>
                          <button
                            type="button"
                            className="px-1.5 text-secondary hover:text-foreground cursor-pointer"
                            onClick={() => adjustExtraQty(prod.id, 1)}
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
                {filteredExtras.length === 0 ? (
                  <p className="col-span-full py-4 text-center text-xs text-muted">
                    No matching samagri found.
                  </p>
                ) : null}
              </div>
            </div>
          ) : null}
        </div>
      ) : null}

      <div className="flex flex-wrap items-center gap-3 pt-1">
        <Button
          size="lg"
          disabled={!inStock || isMutating}
          onClick={handleAddPackage}
        >
          {added ? (
            <>
              <Check className="h-4 w-4" />
              Added to Cart
            </>
          ) : (
            <>
              <ShoppingBag className="h-4 w-4" />
              Add to Cart · {formatInrFromPaise(combinedTotalPaise)}
            </>
          )}
        </Button>
        <Button
          size="lg"
          variant="outline"
          onClick={() => router.push("/cart")}
        >
          View Cart
        </Button>
      </div>
    </div>
  );
}
