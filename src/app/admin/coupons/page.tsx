import { Suspense } from "react";
import { SectionHeader } from "@/components/ui";
import { CouponsClient } from "@/components/admin/coupons-client";
import { createSupabaseServerClient } from "@/lib/supabase/server";

async function AdminCouponsContent() {
  const supabase = await createSupabaseServerClient();
  const { data: coupons } = await supabase
    .from("coupons")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <SectionHeader
        eyebrow="Promotions"
        title="Coupons"
        description="Create percentage or fixed-INR discount codes validated server-side during checkout."
      />
      <CouponsClient initialCoupons={coupons ?? []} />
    </div>
  );
}

export default function AdminCouponsPage() {
  return (
    <Suspense
      fallback={
        <div className="h-64 animate-pulse rounded-2xl border border-border bg-card" />
      }
    >
      <AdminCouponsContent />
    </Suspense>
  );
}
