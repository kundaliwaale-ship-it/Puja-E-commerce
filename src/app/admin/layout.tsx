import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { ShieldAlert } from "lucide-react";
import { AdminSidebar } from "@/components/admin/sidebar";
import { Button, Card, CardContent } from "@/components/ui";
import { getAdminUser } from "@/lib/auth/admin";

async function AdminGuard({ children }: { children: React.ReactNode }) {
  const { status, user } = await getAdminUser();

  if (status === "unauthenticated") {
    redirect("/login?next=/admin");
  }

  if (status === "forbidden") {
    return (
      <div className="flex min-h-[70vh] items-center justify-center p-6">
        <Card className="max-w-md border-border">
          <CardContent className="flex flex-col items-center gap-4 p-8 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-crimson-soft text-crimson">
              <ShieldAlert className="h-6 w-6" />
            </div>
            <h1 className="font-display text-3xl font-medium text-foreground">
              Admin Access Required
            </h1>
            <p className="text-sm leading-relaxed text-secondary">
              Signed in as <span className="font-medium">{user?.email}</span>,
              which does not have administrator privileges.
            </p>
            <div className="flex gap-3 pt-2">
              <Link href="/">
                <Button variant="outline">Back to Storefront</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground lg:flex-row">
      <AdminSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-[72px] items-center justify-between border-b border-border bg-card px-6 lg:px-8">
          <div className="h-[2px] fixed top-0 right-0 left-0 z-40 hidden bg-gradient-to-r from-crimson via-saffron to-crimson lg:block" />
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted">
            Operations Console
          </p>
          <span className="rounded-full bg-surface px-3.5 py-1.5 text-xs font-medium text-secondary">
            {user?.fullName || user?.email}
          </span>
        </header>
        <main className="flex-1 bg-elevated/50 p-6 lg:p-10">{children}</main>
      </div>
    </div>
  );
}

export default function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-background">
          <p className="text-sm text-muted">Loading admin workspace...</p>
        </div>
      }
    >
      <AdminGuard>{children}</AdminGuard>
    </Suspense>
  );
}
