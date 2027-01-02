import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Container } from "@/components/ui";
import { AccountClient } from "@/components/storefront/account-client";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { addressService, orderService } from "@/services";

async function AccountContent() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const [{ data: profile }, addresses, orders] = await Promise.all([
    supabase
      .from("profiles")
      .select("full_name")
      .eq("id", user.id)
      .maybeSingle(),
    addressService.listUserAddresses(user.id),
    orderService.listUserOrders(user.id),
  ]);

  return (
    <AccountClient
      email={user.email ?? ""}
      fullName={profile?.full_name ?? null}
      initialAddresses={addresses}
      orders={orders}
    />
  );
}

export default function AccountPage() {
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
          <AccountContent />
        </Suspense>
      </Container>
    </div>
  );
}
