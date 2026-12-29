import { Suspense } from "react";
import { Card, CardContent, CardHeader, SectionHeader } from "@/components/ui";
import { InventoryClient } from "@/components/admin/inventory-client";
import { createSupabaseServerClient } from "@/lib/supabase/server";

async function AdminInventoryContent() {
  const supabase = await createSupabaseServerClient();
  const [{ data: inventory }, { data: products }, { data: movements }] =
    await Promise.all([
      supabase.from("inventory").select("*"),
      supabase.from("products").select("*"),
      supabase
        .from("inventory_movements")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(20),
    ]);

  const productMap = new Map((products ?? []).map((p) => [p.id, p]));
  const rows = (inventory ?? []).map((r) => ({
    ...r,
    product: productMap.get(r.product_id),
  }));

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <SectionHeader
        eyebrow="Stock Control"
        title="Inventory & Movements"
        description="All adjustments run through the transactional adjust_product_inventory RPC, preventing negative stock or dipping below reserved counts."
      />

      <InventoryClient initialRows={rows} />

      <Card>
        <CardHeader>
          <h2 className="font-display text-xl font-medium text-foreground">
            Recent Inventory Movements
          </h2>
        </CardHeader>
        <CardContent>
          {!movements || movements.length === 0 ? (
            <p className="text-sm text-muted">No stock movements logged yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-border text-[11px] font-semibold uppercase tracking-wider text-muted">
                    <th className="py-2 pr-4">Product</th>
                    <th className="py-2 pr-4">Reason</th>
                    <th className="py-2 pr-4 text-right">Delta</th>
                    <th className="py-2 pr-4 text-right">On Hand After</th>
                    <th className="py-2 text-right">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/70">
                  {movements.map((m) => (
                    <tr key={m.id}>
                      <td className="py-2.5 pr-4 font-medium text-foreground">
                        {productMap.get(m.product_id)?.name ?? m.product_id}
                      </td>
                      <td className="py-2.5 pr-4 text-secondary">{m.reason}</td>
                      <td
                        className={`py-2.5 pr-4 text-right font-semibold tabular-nums ${
                          m.delta > 0
                            ? "text-success"
                            : m.delta < 0
                            ? "text-crimson"
                            : "text-muted"
                        }`}
                      >
                        {m.delta > 0 ? `+${m.delta}` : m.delta}
                      </td>
                      <td className="py-2.5 pr-4 text-right tabular-nums">
                        {m.balance_after ?? "—"}
                      </td>
                      <td className="py-2.5 text-right text-muted">
                        {new Date(m.created_at).toLocaleString("en-IN")}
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

export default function AdminInventoryPage() {
  return (
    <Suspense
      fallback={
        <div className="h-64 animate-pulse rounded-2xl border border-border bg-card" />
      }
    >
      <AdminInventoryContent />
    </Suspense>
  );
}
