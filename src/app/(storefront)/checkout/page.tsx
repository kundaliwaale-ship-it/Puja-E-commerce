"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  Container,
  Input,
  SectionHeader,
} from "@/components/ui";
import { useCart } from "@/components/storefront/cart-provider";
import { formatInrFromPaise } from "@/lib/utils";

export default function CheckoutPage() {
  const router = useRouter();
  const { cart, refreshCart } = useCart();

  const [recipientName, setRecipientName] = useState("");
  const [phone, setPhone] = useState("");
  const [line1, setLine1] = useState("");
  const [line2, setLine2] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [couponCode, setCouponCode] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          shippingAddress: {
            recipientName,
            phone,
            line1,
            line2: line2 || undefined,
            city,
            state,
            postalCode,
            country: "India",
          },
          couponCode: couponCode || undefined,
          notes: notes || undefined,
        }),
      });

      const data = (await res.json()) as {
        orderId?: string;
        error?: string;
      };

      if (!res.ok || !data.orderId) {
        setError(data.error ?? "Unable to place order.");
        return;
      }

      await refreshCart();
      router.push(`/orders/${data.orderId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Checkout failed.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="py-6 sm:py-12">
      <Container className="space-y-8">
        <SectionHeader
          eyebrow="Checkout"
          title="Delivery & Order Confirmation"
          description="Stock is reserved atomically on order creation. Razorpay payment checkout will be connected in the next phase."
        />

        <div className="grid gap-8 lg:grid-cols-12">
          <form onSubmit={handleSubmit} className="space-y-6 lg:col-span-8">
            <Card>
              <CardHeader>
                <h2 className="font-display text-2xl font-semibold text-foreground">
                  Shipping Address
                </h2>
              </CardHeader>
              <CardContent className="grid gap-4 sm:grid-cols-2">
                <Input
                  id="recipientName"
                  label="Recipient Name"
                  required
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                />
                <Input
                  id="phone"
                  label="Phone Number"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
                <div className="sm:col-span-2">
                  <Input
                    id="line1"
                    label="Address Line 1"
                    required
                    value={line1}
                    onChange={(e) => setLine1(e.target.value)}
                  />
                </div>
                <div className="sm:col-span-2">
                  <Input
                    id="line2"
                    label="Address Line 2 (Optional)"
                    value={line2}
                    onChange={(e) => setLine2(e.target.value)}
                  />
                </div>
                <Input
                  id="city"
                  label="City"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                />
                <Input
                  id="state"
                  label="State"
                  required
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                />
                <Input
                  id="postalCode"
                  label="PIN Code"
                  required
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                />
                <Input
                  id="couponCode"
                  label="Coupon Code (Optional)"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  placeholder="Enter code"
                />
                <div className="sm:col-span-2">
                  <Input
                    id="notes"
                    label="Puja Date / Delivery Notes (Optional)"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  />
                </div>
              </CardContent>
            </Card>

            {error ? (
              <p className="rounded-lg bg-danger-soft px-4 py-3 text-sm text-danger">
                {error}
              </p>
            ) : null}

            <Button
              type="submit"
              size="lg"
              disabled={isSubmitting || cart.items.length === 0}
            >
              {isSubmitting ? "Reserving Stock & Creating Order..." : "Place Order"}
            </Button>
          </form>

          <div className="lg:col-span-4">
            <Card>
              <CardHeader>
                <h2 className="font-display text-2xl font-semibold text-foreground">
                  Order Summary
                </h2>
              </CardHeader>
              <CardContent className="space-y-3">
                {cart.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-2 text-xs"
                  >
                    <span className="text-secondary">
                      {item.title} × {item.quantity}
                    </span>
                    <span className="font-semibold text-foreground">
                      {formatInrFromPaise(item.lineTotalPaise)}
                    </span>
                  </div>
                ))}
                <div className="border-t border-border pt-3 flex items-center justify-between">
                  <span className="text-sm font-semibold text-foreground">
                    Total
                  </span>
                  <span className="text-lg font-semibold text-foreground">
                    {formatInrFromPaise(cart.subtotalPaise)}
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </Container>
    </div>
  );
}
