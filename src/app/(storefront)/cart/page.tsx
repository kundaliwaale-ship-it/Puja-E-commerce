"use client";

import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Layers,
  Minus,
  Package,
  Plus,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import {
  Badge,
  Button,
  Container,
  SectionHeader,
} from "@/components/ui";
import { useCart } from "@/components/storefront/cart-provider";
import { formatInrFromPaise } from "@/lib/utils";

const quickStartPackages = [
  { label: "Satyanarayan Puja", slug: "satyanarayan-puja" },
  { label: "Bhoomi Pujan", slug: "bhoomi-pujan" },
  { label: "Griha Pravesh Havan", slug: "griha-pravesh-havan" },
  { label: "Lakshmi Puja", slug: "lakshmi-puja" },
  { label: "Ganesh Puja", slug: "ganesh-puja" },
];

export default function CartPage() {
  const { cart, isLoading, isMutating, updateQuantity, removeItem } = useCart();

  const topLevelItems = cart.items.filter((i) => !i.parent_cart_item_id);
  const extrasByParent = new Map<string, typeof cart.items>();
  for (const item of cart.items) {
    if (item.parent_cart_item_id) {
      const list = extrasByParent.get(item.parent_cart_item_id) ?? [];
      list.push(item);
      extrasByParent.set(item.parent_cart_item_id, list);
    }
  }

  return (
    <div className="relative min-h-[70vh] overflow-hidden bg-surface/55 py-6 sm:py-12">
      <div
        className="pointer-events-none absolute -top-24 left-1/4 h-80 w-80 rounded-full bg-crimson/[0.08] blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute top-40 right-1/4 h-80 w-80 rounded-full bg-saffron/[0.1] blur-3xl"
        aria-hidden="true"
      />

      <Container className="relative space-y-8">
        <SectionHeader
          eyebrow="Your Selection"
          title="Shopping Cart"
          description="Review your puja packages, attached extra samagri, and individual items before checkout."
        />

        {isLoading ? (
          <div className="h-60 animate-pulse rounded-3xl border border-white/80 bg-white/60 backdrop-blur-md" />
        ) : topLevelItems.length === 0 ? (
          <div className="overflow-hidden rounded-3xl border border-white/80 bg-white/70 shadow-[0_20px_50px_-24px_rgba(23,25,30,0.14),inset_0_1px_0_rgba(255,255,255,0.95)] ring-1 ring-border/70 backdrop-blur-md">
            <div className="h-1 w-full bg-gradient-to-r from-crimson via-saffron to-crimson" />
            <div className="flex flex-col items-center px-6 py-12 text-center sm:px-10 sm:py-14">
              <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/90 bg-gradient-to-br from-crimson-soft to-saffron-soft shadow-sm">
                <ShoppingBag className="h-6 w-6 text-crimson" />
              </div>

              <h2 className="font-display text-3xl font-medium tracking-[-0.02em] text-foreground sm:text-4xl">
                Your cart is{" "}
                <span className="italic font-normal text-crimson">
                  currently empty
                </span>
              </h2>
              <p className="mt-2.5 max-w-md text-sm leading-relaxed text-secondary sm:text-[15px]">
                Start with a complete puja kit or pick individual samagri items
                tailored to your ceremony.
              </p>

              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <Link href="/packages">
                  <Button size="lg">
                    Browse Puja Packages
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/products">
                  <Button variant="outline" size="lg">
                    <Layers className="h-4 w-4 text-saffron" />
                    Individual Samagri
                  </Button>
                </Link>
              </div>
            </div>

            <div className="border-t border-border/60 bg-white/45 px-6 py-5 sm:px-10">
              <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">
                  Popular Puja Kits
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2">
                  {quickStartPackages.map((kit) => (
                    <Link
                      key={kit.slug}
                      href={`/packages/${kit.slug}`}
                      className="inline-flex items-center gap-1 rounded-full border border-border/80 bg-white/80 px-3 py-1.5 text-xs font-medium text-secondary transition-colors hover:border-crimson/35 hover:bg-crimson-soft/40 hover:text-crimson"
                    >
                      {kit.label}
                      <ArrowUpRight className="h-3 w-3 text-saffron" />
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid gap-7 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-8">
              {topLevelItems.map((item) => {
                const extras = extrasByParent.get(item.id) ?? [];
                const isPackage = item.item_type === "package";
                return (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-white/80 bg-white/70 p-5 shadow-[0_10px_30px_-18px_rgba(23,25,30,0.14),inset_0_1px_0_rgba(255,255,255,0.95)] ring-1 ring-border/70 backdrop-blur-md"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-start gap-3.5">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/90 bg-gradient-to-br from-surface to-crimson-soft/40">
                          {isPackage ? (
                            <Package className="h-5 w-5 text-crimson" />
                          ) : (
                            <Layers className="h-5 w-5 text-saffron" />
                          )}
                        </div>
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge tone={isPackage ? "crimson" : "saffron"}>
                              {isPackage ? "Puja Package" : "Samagri"}
                            </Badge>
                            {item.unitLabel ? (
                              <span className="text-[11px] text-muted">
                                {item.unitLabel}
                              </span>
                            ) : null}
                          </div>
                          <Link
                            href={
                              isPackage
                                ? `/packages/${item.slug}`
                                : `/products/${item.slug}`
                            }
                            className="block font-display text-xl font-medium text-foreground transition-colors hover:text-crimson"
                          >
                            {item.title}
                          </Link>
                          <p className="text-xs text-secondary tabular-nums">
                            {formatInrFromPaise(item.unitPricePaise)} each
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="inline-flex items-center rounded-full border border-border bg-white/85">
                          <button
                            type="button"
                            className="p-2 text-secondary hover:text-foreground cursor-pointer"
                            disabled={isMutating}
                            onClick={() =>
                              updateQuantity(item.id, item.quantity - 1)
                            }
                            aria-label="Decrease quantity"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="min-w-7 text-center text-xs font-semibold tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            className="p-2 text-secondary hover:text-foreground cursor-pointer"
                            disabled={isMutating}
                            onClick={() =>
                              updateQuantity(item.id, item.quantity + 1)
                            }
                            aria-label="Increase quantity"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <span className="min-w-20 text-right text-sm font-semibold tabular-nums text-foreground">
                          {formatInrFromPaise(item.lineTotalPaise)}
                        </span>

                        <button
                          type="button"
                          className="rounded-full p-2 text-muted transition-colors hover:bg-danger-soft hover:text-danger cursor-pointer"
                          disabled={isMutating}
                          onClick={() => removeItem(item.id)}
                          aria-label="Remove item"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    {extras.length > 0 ? (
                      <div className="mt-4 space-y-2 rounded-xl border border-border/70 bg-elevated/80 p-3.5">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted">
                          Extra Samagri Attached
                        </p>
                        {extras.map((extra) => (
                          <div
                            key={extra.id}
                            className="flex items-center justify-between gap-3 text-xs"
                          >
                            <span className="font-medium text-foreground">
                              {extra.title}{" "}
                              <span className="text-muted">
                                × {extra.quantity}
                              </span>
                            </span>
                            <div className="flex items-center gap-3">
                              <span className="font-semibold tabular-nums text-foreground">
                                {formatInrFromPaise(extra.lineTotalPaise)}
                              </span>
                              <button
                                type="button"
                                className="text-muted hover:text-danger cursor-pointer"
                                disabled={isMutating}
                                onClick={() => removeItem(extra.id)}
                                aria-label="Remove extra"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>

            <div className="lg:col-span-4">
              <div className="sticky top-24 overflow-hidden rounded-2xl border border-white/80 bg-white/75 shadow-[0_14px_36px_-18px_rgba(23,25,30,0.16),inset_0_1px_0_rgba(255,255,255,0.95)] ring-1 ring-border/70 backdrop-blur-md">
                <div className="h-1 w-full bg-gradient-to-r from-crimson to-saffron" />
                <div className="space-y-4 p-6">
                  <h2 className="font-display text-2xl font-medium text-foreground">
                    Order Summary
                  </h2>
                  <div className="flex items-center justify-between text-sm text-secondary">
                    <span>Items ({cart.itemCount})</span>
                    <span className="font-semibold tabular-nums text-foreground">
                      {formatInrFromPaise(cart.subtotalPaise)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-t border-border/70 pt-4">
                    <span className="text-sm font-semibold text-foreground">
                      Subtotal
                    </span>
                    <span className="text-xl font-semibold tabular-nums text-foreground">
                      {formatInrFromPaise(cart.subtotalPaise)}
                    </span>
                  </div>
                  <Link href="/checkout" className="block pt-1">
                    <Button className="w-full" size="lg">
                      Proceed to Checkout
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                  <p className="text-center text-[11px] text-muted">
                    Stock is reserved atomically at checkout.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </Container>
    </div>
  );
}
