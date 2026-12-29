import { Suspense } from "react";
import {
  Badge,
  Card,
  CardContent,
  CardHeader,
  SectionHeader,
} from "@/components/ui";
import { getRazorpayServerConfig } from "@/lib/razorpay/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { formatInrFromPaise } from "@/lib/utils";

async function AdminPaymentsContent() {
  const razorpay = getRazorpayServerConfig();
  const supabase = await createSupabaseServerClient();
  const { data: payments } = await supabase
    .from("payments")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(50);

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <SectionHeader
        eyebrow="Gateway & Ledger"
        title="Payments"
        description="Track Razorpay payment records and server gateway configuration status."
      />

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <h2 className="font-display text-xl font-medium text-foreground">
            Razorpay Configuration
          </h2>
          <Badge tone={razorpay.isConfigured ? "success" : "warning"}>
            {razorpay.isConfigured ? "Keys Configured" : "Awaiting Keys"}
          </Badge>
        </CardHeader>
        <CardContent className="text-sm text-secondary">
          Webhook secret:{" "}
          <span className="font-semibold text-foreground">
            {razorpay.isWebhookConfigured ? "Configured" : "Not set"}
          </span>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          {!payments || payments.length === 0 ? (
            <p className="p-8 text-sm text-muted">No payment records yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-border bg-surface/60 text-[11px] font-semibold uppercase tracking-wider text-muted">
                    <th className="px-5 py-3">Provider</th>
                    <th className="px-5 py-3">Provider Order ID</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3 text-right">Amount</th>
                    <th className="px-5 py-3 text-right">Created</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/70">
                  {payments.map((p) => (
                    <tr key={p.id}>
                      <td className="px-5 py-3 font-medium capitalize">
                        {p.provider}
                      </td>
                      <td className="px-5 py-3 font-mono text-xs text-secondary">
                        {p.provider_order_id ?? "Pending"}
                      </td>
                      <td className="px-5 py-3">
                        <Badge
                          tone={
                            p.status === "captured"
                              ? "success"
                              : p.status === "failed"
                              ? "danger"
                              : "saffron"
                          }
                        >
                          {p.status}
                        </Badge>
                      </td>
                      <td className="px-5 py-3 text-right font-semibold tabular-nums">
                        {formatInrFromPaise(p.amount_paise)}
                      </td>
                      <td className="px-5 py-3 text-right text-xs text-muted">
                        {new Date(p.created_at).toLocaleDateString("en-IN")}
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

export default function AdminPaymentsPage() {
  return (
    <Suspense
      fallback={
        <div className="h-64 animate-pulse rounded-2xl border border-border bg-card" />
      }
    >
      <AdminPaymentsContent />
    </Suspense>
  );
}
