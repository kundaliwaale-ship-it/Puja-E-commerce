import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import { Badge, SectionHeader } from "@/components/ui";
import { PackageCompositionClient } from "@/components/admin/package-composition-client";
import { createSupabaseServerClient } from "@/lib/supabase/server";

async function CompositionContent({
  paramsPromise,
}: {
  paramsPromise: Promise<{ id: string }>;
}) {
  const { id } = await paramsPromise;
  const supabase = await createSupabaseServerClient();

  const [
    { data: pkg },
    { data: items },
    { data: products },
    { data: availability },
  ] = await Promise.all([
    supabase.from("puja_packages").select("*").eq("id", id).maybeSingle(),
    supabase
      .from("package_items")
      .select("*")
      .eq("package_id", id)
      .order("sort_order"),
    supabase.from("products").select("*").order("name"),
    supabase.rpc("get_package_availability", { p_package_id: id }),
  ]);

  if (!pkg) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <Link
        href="/admin/packages"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-secondary hover:text-crimson"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Puja Packages
      </Link>

      <div className="flex flex-wrap items-end justify-between gap-4">
        <SectionHeader
          eyebrow={pkg.puja_type}
          title={pkg.name}
          description="Add or remove component samagri items. Live kit availability updates automatically from component stock."
        />
        <Badge tone={(availability ?? 0) > 0 ? "success" : "danger"}>
          {availability ?? 0} kits buildable
        </Badge>
      </div>

      <PackageCompositionClient
        packageId={pkg.id}
        initialItems={items ?? []}
        products={products ?? []}
      />
    </div>
  );
}

export default function AdminPackageCompositionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="h-64 animate-pulse rounded-2xl border border-border bg-card" />
      }
    >
      <CompositionContent paramsPromise={params} />
    </Suspense>
  );
}
