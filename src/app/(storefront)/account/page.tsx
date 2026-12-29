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
    <div className="py-6 sm:py-12">
      <Container>
        <Suspense
          fallback={
            <div className="h-72 animate-pulse rounded-xl border border-border bg-surface" />
          }
        >
          <AccountContent />
        </Suspense>
      </Container>
    </div>
  );
}
