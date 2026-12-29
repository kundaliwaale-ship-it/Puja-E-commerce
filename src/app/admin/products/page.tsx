import { Suspense } from "react";
import { SectionHeader } from "@/components/ui";
import { ProductsClient } from "@/components/admin/products-client";
import { createSupabaseServerClient } from "@/lib/supabase/server";

async function AdminProductsContent() {
  const supabase = await createSupabaseServerClient();
  const [{ data: categories }, { data: products }] = await Promise.all([
    supabase.from("categories").select("*").order("sort_order"),
    supabase
      .from("products")
      .select("*")
      .order("created_at", { ascending: false }),
  ]);

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <SectionHeader
        eyebrow="Catalog"
        title="Products & Categories"
        description="Every product automatically receives a central inventory record and can belong to multiple puja packages."
      />
      <ProductsClient
        initialCategories={categories ?? []}
        initialProducts={products ?? []}
      />
    </div>
  );
}

export default function AdminProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="h-64 animate-pulse rounded-2xl border border-border bg-card" />
      }
    >
      <AdminProductsContent />
    </Suspense>
  );
}
