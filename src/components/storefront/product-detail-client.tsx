"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Check, Minus, Plus, ShoppingBag } from "lucide-react";
import { Badge, Button } from "@/components/ui";
import { useCart } from "@/components/storefront/cart-provider";
import { formatInrFromPaise } from "@/lib/utils";
import type { Product } from "@/types";

export function ProductDetailClient({
  product,
  availableQty,
}: {
  product: Product;
  availableQty: number;
}) {
  const router = useRouter();
  const { addToCart, isMutating } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const inStock = availableQty > 0;

  async function handleAdd() {
    await addToCart({
      itemType: "product",
      productId: product.id,
      quantity,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1600);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-2xl font-semibold text-foreground">
          {formatInrFromPaise(product.price_paise)}
        </span>
        <Badge tone={inStock ? "success" : "danger"}>
          {inStock ? `${availableQty} available` : "Out of stock"}
        </Badge>
      </div>

      <div className="flex items-center gap-3">
        <span className="text-xs font-medium uppercase tracking-wider text-secondary">
          Quantity
        </span>
        <div className="inline-flex items-center rounded-lg border border-border bg-card">
          <button
            type="button"
            className="p-2 text-secondary hover:text-foreground disabled:opacity-40 cursor-pointer"
            disabled={quantity <= 1}
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
          >
            <Minus className="h-4 w-4" />
          </button>
          <span className="min-w-8 text-center text-sm font-medium">
            {quantity}
          </span>
          <button
            type="button"
            className="p-2 text-secondary hover:text-foreground disabled:opacity-40 cursor-pointer"
            disabled={!inStock || quantity >= availableQty}
            onClick={() => setQuantity((q) => Math.min(availableQty, q + 1))}
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Button
          size="lg"
          disabled={!inStock || isMutating}
          onClick={handleAdd}
        >
          {added ? (
            <>
              <Check className="h-4 w-4" />
              Added to Cart
            </>
          ) : (
            <>
              <ShoppingBag className="h-4 w-4" />
              Add to Cart
            </>
          )}
        </Button>
        <Button size="lg" variant="outline" onClick={() => router.push("/cart")}>
          View Cart
        </Button>
      </div>
    </div>
  );
}
