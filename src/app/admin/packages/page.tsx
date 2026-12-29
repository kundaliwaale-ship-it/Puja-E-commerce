import { Suspense } from "react";
import { SectionHeader } from "@/components/ui";
import { PackagesClient } from "@/components/admin/packages-client";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { computePackageAvailabilityFromMaps } from "@/services";
import type { InventoryRecord, PackageItem } from "@/types";

async function AdminPackagesContent() {
  const supabase = await createSupabaseServerClient();
  const [
    { data: packages },
    { data: itemRows },
    { data: invRows },
    { data: activeProds },
  ] = await Promise.all([
    supabase
      .from("puja_packages")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase.from("package_items").select("*"),
    supabase.from("inventory").select("*"),
    supabase.from("products").select("id").eq("is_active", true),
  ]);

  const itemsByPackage = new Map<string, PackageItem[]>();
  for (const item of itemRows ?? []) {
    const list = itemsByPackage.get(item.package_id) ?? [];
    list.push(item);
    itemsByPackage.set(item.package_id, list);
  }
  const inventoryMap = new Map<string, InventoryRecord>(
    (invRows ?? []).map((r) => [r.product_id, r])
  );
  const activeProductIds = new Set((activeProds ?? []).map((p) => p.id));

  const pkgList = packages ?? [];
  const availabilityMap: Record<string, number> = {};
  for (const pkg of pkgList) {
    availabilityMap[pkg.id] = computePackageAvailabilityFromMaps(
      pkg,
      itemsByPackage.get(pkg.id) ?? [],
      inventoryMap,
      activeProductIds
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <SectionHeader
        eyebrow="Packages"
        title="Puja Packages"
        description="Create complete puja packages and open any package to compose its included individual samagri items."
      />
      <PackagesClient
        initialPackages={pkgList}
        availabilityMap={availabilityMap}
      />
    </div>
  );
}

export default function AdminPackagesPage() {
  return (
    <Suspense
      fallback={
        <div className="h-64 animate-pulse rounded-2xl border border-border bg-card" />
      }
    >
      <AdminPackagesContent />
    </Suspense>
  );
}
