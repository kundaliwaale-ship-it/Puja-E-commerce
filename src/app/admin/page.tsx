import Link from "next/link";
import { Suspense } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Boxes,
  PackageCheck,
  ShoppingCart,
} from "lucide-react";
import {
  Badge,
  Card,
  CardContent,
  CardHeader,
  SectionHeader,
} from "@/components/ui";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { formatInrFromPaise } from "@/lib/utils";

async function AdminOverviewContent() {
  const supabase = await createSupabaseServerClient();

  const [
    { count: packageCount },
    { count: productCount },
    { count: orderCount },
    { data: inventoryRows },
    { data: recentOrders },
  ] = await Promise.all([
    supabase
      .from("puja_packages")
      .select("id", { count: "exact", head: true })
      .eq("is_active", true),
    supabase
      .from("products")
      .select("id", { count: "exact", head: true })
      .eq("is_active", true),
    supabase
      .from("orders")
      .select("id", { count: "exact", head: true })
      .in("status", ["pending", "confirmed"]),
    supabase.from("inventory").select("*"),
    supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(6),
  ]);

  const lowStockCount = (inventoryRows ?? []).filter(
    (r) => r.quantity_on_hand - r.quantity_reserved <= r.low_stock_threshold
  ).length;

  const stats = [
    {
      label: "Active Packages",
      value: packageCount ?? 0,
      href: "/admin/packages",
      icon: PackageCheck,
      tone: "text-crimson bg-crimson-soft",
    },
    {
      label: "Active Products",
      value: productCount ?? 0,
      href: "/admin/products",
      icon: Boxes,
      tone: "text-saffron bg-saffron-soft",
    },
    {
      label: "Low Stock SKUs",
      value: lowStockCount,
      href: "/admin/inventory",
      icon: AlertTriangle,
      tone:
        lowStockCount > 0
          ? "text-crimson bg-crimson-soft"
          : "text-success bg-success-soft",
    },
    {
      label: "Open Orders",
      value: orderCount ?? 0,
      href: "/admin/orders",
      icon: ShoppingCart,
      tone: "text-saffron bg-saffron-soft",
    },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-10">
      <SectionHeader
        eyebrow="Overview"
        title="Store Operations"
        description="Manage puja packages, component composition, individual samagri, inventory levels, orders, and coupons."
      />

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link key={stat.label} href={stat.href} className="group block">
              <Card className="h-full transition-all duration-150 group-hover:-translate-y-0.5 group-hover:border-crimson/35">
                <CardContent className="flex items-start justify-between p-6">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
                      {stat.label}
                    </p>
                    <p className="mt-2 font-display text-4xl font-medium tabular-nums text-foreground">
                      {stat.value}
                    </p>
                  </div>
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-xl ${stat.tone}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <h2 className="font-display text-2xl font-medium text-foreground">
            Recent Orders
          </h2>
          <Link
            href="/admin/orders"
            className="inline-flex items-center gap-1 text-xs font-semibold text-crimson hover:underline"
          >
            View all
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </CardHeader>
        <CardContent>
          {!recentOrders || recentOrders.length === 0 ? (
            <p className="text-sm text-muted">No orders placed yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-border text-[11px] font-semibold uppercase tracking-wider text-muted">
                    <th className="py-2.5 pr-4">Order</th>
                    <th className="py-2.5 pr-4">Status</th>
                    <th className="py-2.5 pr-4">Inventory</th>
                    <th className="py-2.5 pr-4">Date</th>
                    <th className="py-2.5 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/70">
                  {recentOrders.map((o) => (
                    <tr key={o.id}>
                      <td className="py-3 pr-4 font-semibold text-foreground">
                        {o.order_number}
                      </td>
                      <td className="py-3 pr-4">
                        <Badge tone="crimson">{o.status}</Badge>
                      </td>
                      <td className="py-3 pr-4">
                        <Badge tone="neutral">{o.inventory_state}</Badge>
                      </td>
                      <td className="py-3 pr-4 text-xs text-secondary">
                        {new Date(o.created_at).toLocaleDateString("en-IN")}
                      </td>
                      <td className="py-3 text-right font-semibold tabular-nums">
                        {formatInrFromPaise(o.total_paise)}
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

export default function AdminOverviewPage() {
  return (
    <Suspense
      fallback={
        <div className="h-64 animate-pulse rounded-2xl border border-border bg-card" />
      }
    >
      <AdminOverviewContent />
    </Suspense>
  );
}
