import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CheckCircle2 } from "lucide-react";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  Container,
} from "@/components/ui";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { formatInrFromPaise } from "@/lib/utils";
import type { ShippingAddress } from "@/types";

async function OrderDetailContent({
  paramsPromise,
}: {
  paramsPromise: Promise<{ id: string }>;
}) {
  const { id } = await paramsPromise;
  const admin = createSupabaseAdminClient();

  const { data: order } = await admin
    .from("orders")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!order) {
    notFound();
  }

  const { data: items } = await admin
    .from("order_items")
    .select("*")
    .eq("order_id", order.id)
    .order("created_at", { ascending: true });

  const address = order.shipping_address as unknown as ShippingAddress;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Card className="bg-surface">
        <CardContent className="flex flex-col gap-3 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-6 w-6 text-success" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                Order Created
              </p>
              <h1 className="font-display text-3xl font-semibold text-foreground">
                {order.order_number}
              </h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge tone="saffron">{order.status}</Badge>
            <Badge tone="success">Inventory: {order.inventory_state}</Badge>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="font-display text-2xl font-semibold text-foreground">
            Items
          </h2>
        </CardHeader>
        <CardContent className="space-y-3">
          {(items ?? []).map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-4 border-b border-border pb-3 last:border-b-0 last:pb-0"
            >
              <div>
                <p className="text-sm font-medium text-foreground">
                  {item.title_snapshot}
                </p>
                <p className="text-xs text-muted">
                  Qty {item.quantity} × {formatInrFromPaise(item.unit_price_paise)}
                </p>
              </div>
              <span className="text-sm font-semibold text-foreground">
                {formatInrFromPaise(item.line_total_paise)}
              </span>
            </div>
          ))}
          <div className="flex items-center justify-between border-t border-border pt-4">
            <span className="text-sm font-semibold text-foreground">Total</span>
            <span className="text-lg font-semibold text-foreground">
              {formatInrFromPaise(order.total_paise)}
            </span>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="font-display text-2xl font-semibold text-foreground">
            Delivery Address Snapshot
          </h2>
        </CardHeader>
        <CardContent className="text-sm text-secondary space-y-1">
          <p className="font-medium text-foreground">{address.recipientName}</p>
          <p>{address.line1}</p>
          {address.line2 ? <p>{address.line2}</p> : null}
          <p>
            {address.city}, {address.state} — {address.postalCode}
          </p>
          <p>Phone: {address.phone}</p>
        </CardContent>
      </Card>

      <div className="flex flex-wrap gap-3">
        <Link href="/packages">
          <Button variant="outline">Continue Shopping</Button>
        </Link>
        <Link href="/account">
          <Button>View My Orders</Button>
        </Link>
      </div>
    </div>
  );
}

export default function OrderConfirmationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <div className="relative min-h-[70vh] overflow-hidden bg-surface/55 py-6 sm:py-12">
      <div
        className="pointer-events-none absolute -top-24 left-1/4 h-72 w-72 rounded-full bg-crimson/[0.08] blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute top-40 right-1/4 h-72 w-72 rounded-full bg-saffron/[0.1] blur-3xl"
        aria-hidden="true"
      />
      <Container className="relative">
        <Suspense
          fallback={
            <div className="h-72 animate-pulse rounded-2xl border border-white/80 bg-white/60" />
          }
        >
          <OrderDetailContent paramsPromise={params} />
        </Suspense>
      </Container>
    </div>
  );
}
