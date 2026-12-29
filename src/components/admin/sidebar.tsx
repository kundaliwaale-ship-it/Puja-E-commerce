"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Boxes,
  CreditCard,
  LayoutDashboard,
  PackageCheck,
  ShoppingCart,
  Store,
  Tag,
  Warehouse,
} from "lucide-react";

const adminNavItems = [
  { label: "Overview", href: "/admin", icon: LayoutDashboard },
  { label: "Puja Packages", href: "/admin/packages", icon: PackageCheck },
  { label: "Products", href: "/admin/products", icon: Boxes },
  { label: "Inventory", href: "/admin/inventory", icon: Warehouse },
  { label: "Orders", href: "/admin/orders", icon: ShoppingCart },
  { label: "Payments", href: "/admin/payments", icon: CreditCard },
  { label: "Coupons", href: "/admin/coupons", icon: Tag },
];

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-full border-b border-border bg-surface lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:border-r lg:border-b-0">
      <div className="h-[2px] w-full bg-gradient-to-r from-crimson via-saffron to-crimson lg:hidden" />
      <div className="flex h-[72px] items-center justify-between border-b border-border px-5">
        <Link href="/admin" className="flex items-center gap-2.5">
          <span
            className="flex h-6 w-6 items-center justify-center rounded-full bg-crimson"
            aria-hidden="true"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-saffron" />
          </span>
          <div>
            <p className="font-display text-xl font-medium leading-none tracking-[-0.02em] text-foreground">
              Samagri
            </p>
            <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-crimson">
              Admin
            </p>
          </div>
        </Link>
      </div>

      <nav className="flex gap-1 overflow-x-auto p-3 lg:flex-1 lg:flex-col lg:gap-1">
        {adminNavItems.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/admin"
              ? pathname === "/admin"
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`inline-flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-[13px] font-medium transition-colors ${
                active
                  ? "bg-crimson text-white shadow-xs"
                  : "text-secondary hover:bg-card hover:text-foreground"
              }`}
            >
              <Icon
                className={`h-4 w-4 ${active ? "text-saffron-soft" : "text-saffron"}`}
              />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="hidden border-t border-border p-4 lg:block">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-semibold text-secondary transition-colors hover:text-crimson"
        >
          <Store className="h-4 w-4 text-saffron" />
          Return to Storefront
        </Link>
      </div>
    </aside>
  );
}
