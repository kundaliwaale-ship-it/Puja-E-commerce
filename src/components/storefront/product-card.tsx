"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, Layers, Plus } from "lucide-react";
import { Button } from "@/components/ui";
import { useCart } from "@/components/storefront/cart-provider";
import { formatInrFromPaise } from "@/lib/utils";
import type { Product } from "@/types";

interface ProductCardProps {
  product: Product;
  availableQty?: number;
}

export function ProductCard({ product, availableQty }: ProductCardProps) {
  const { addToCart, isMutating } = useCart();
  const [added, setAdded] = useState(false);
  const inStock = availableQty === undefined ? true : availableQty > 0;

  async function handleAdd() {
    await addToCart({
      itemType: "product",
      productId: product.id,
      quantity: 1,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  }

  return (
    <div className="group flex h-full flex-col overflow-hidden rounded-2xl border border-white/80 bg-white/65 text-foreground shadow-[0_8px_24px_-14px_rgba(23,25,30,0.12),inset_0_1px_0_rgba(255,255,255,0.95)] ring-1 ring-border/70 backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/85 hover:ring-saffron/45 hover:shadow-[0_14px_30px_-16px_rgba(243,117,43,0.2)] sm:flex-row">
      {/* Compact top tile on mobile, square left tile on sm+ */}
      <Link
        href={`/products/${product.slug}`}
        className="relative flex h-16 w-full shrink-0 items-center justify-center overflow-hidden bg-gradient-to-br from-surface/90 via-saffron-soft/45 to-crimson-soft/30 sm:h-auto sm:w-24"
      >
        {product.image_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.image_url}
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.06]"
          />
        ) : (
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/90 bg-white/75 shadow-xs backdrop-blur-md sm:h-10 sm:w-10 sm:rounded-xl">
            <Layers className="h-4 w-4 text-saffron sm:h-4.5 sm:w-4.5" />
          </div>
        )}
        {availableQty !== undefined ? (
          <span
            className={`absolute top-1.5 right-1.5 inline-flex items-center gap-1 rounded-full bg-white/85 px-1.5 py-0.5 text-[9px] font-semibold backdrop-blur-md sm:hidden ${
              inStock ? "text-success" : "text-danger"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                inStock ? "bg-success" : "bg-danger"
              }`}
              aria-hidden="true"
            />
            {inStock ? "In" : "Out"}
          </span>
        ) : null}
      </Link>

      {/* Right compact text + action */}
      <div className="flex min-w-0 flex-1 flex-col justify-between gap-2 p-2.5 sm:px-3.5 sm:py-3">
        <div className="min-w-0">
          <div className="flex items-start justify-between gap-2">
            <Link
              href={`/products/${product.slug}`}
              className="truncate font-display text-[0.95rem] font-medium leading-tight tracking-[-0.01em] text-foreground transition-colors hover:text-crimson sm:text-[1.05rem]"
            >
              {product.name}
            </Link>
            {availableQty !== undefined ? (
              <span
                className={`mt-1 hidden shrink-0 items-center gap-1 text-[10px] font-semibold sm:inline-flex ${
                  inStock ? "text-success" : "text-danger"
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    inStock ? "bg-success" : "bg-danger"
                  }`}
                  aria-hidden="true"
                />
                {inStock ? "In Stock" : "Out"}
              </span>
            ) : null}
          </div>

          <p className="mt-0.5 truncate text-[10px] text-muted sm:text-[11px]">
            {product.hindi_name ? `${product.hindi_name} · ` : ""}
            {product.unit_label}
          </p>
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="text-[13px] font-semibold tabular-nums text-foreground sm:text-[14px]">
            {formatInrFromPaise(product.price_paise)}
          </span>
          <Button
            size="sm"
            variant={added ? "secondary" : "outline"}
            disabled={!inStock || isMutating}
            onClick={handleAdd}
            className="h-6 px-2 text-[10px] sm:h-7 sm:px-2.5 sm:text-[11px]"
          >
            {added ? (
              <>
                <Check className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
                Added
              </>
            ) : (
              <>
                <Plus className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
                Add
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
