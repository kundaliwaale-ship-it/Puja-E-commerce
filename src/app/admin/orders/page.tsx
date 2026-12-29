import { Suspense } from "react";
import { SectionHeader } from "@/components/ui";
import { OrdersClient } from "@/components/admin/orders-client";
import { createSupabaseServerClient } from "@/lib/supabase/server";

async function AdminOrdersContent() {
  const supabase = await createSupabaseServerClient();
  const { data: orders } = await supabase
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <SectionHeader
        eyebrow="Fulfillment"
        title="Orders"
        description="Update order statuses. Cancelling a reserved order automatically releases its reserved stock back into inventory."
      />
      <OrdersClient initialOrders={orders ?? []} />
    </div>
  );
}

export default function AdminOrdersPage() {
  return (
    <Suspense
      fallback={
        <div className="h-64 animate-pulse rounded-2xl border border-border bg-card" />
      }
    >
      <AdminOrdersContent />
    </Suspense>
  );
}
