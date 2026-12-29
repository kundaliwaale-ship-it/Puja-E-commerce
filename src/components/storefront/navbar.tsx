"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { ShoppingBag, User } from "lucide-react";
import { Container } from "@/components/ui";
import { useCart } from "@/components/storefront/cart-provider";

const navItems = [
  { label: "Home", href: "/" },
  { label: "Puja Packages", href: "/packages" },
  { label: "Individual Samagri", href: "/products" },
];

function ActiveNavLinks() {
  const pathname = usePathname();
  return (
    <>
      {navItems.map((item) => {
        const active =
          item.href === "/"
            ? pathname === "/"
            : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`transition-colors hover:text-crimson ${
              active ? "text-crimson font-semibold" : "text-secondary"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </>
  );
}

function StaticNavLinksFallback() {
  return (
    <>
      {navItems.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className="text-secondary transition-colors hover:text-crimson"
        >
          {item.label}
        </Link>
      ))}
    </>
  );
}

export function StorefrontNavbar() {
  const { cart } = useCart();

  return (
    <header className="sticky top-0 z-30 border-b border-border/80 bg-background/90 backdrop-blur-md">
      <div className="h-[2px] w-full bg-gradient-to-r from-crimson via-saffron to-crimson" />
      <Container className="flex h-13 items-center justify-between gap-3 sm:h-16 sm:gap-6">
        <Link href="/" className="group flex items-center gap-2 sm:gap-2.5">
          <span
            className="flex h-5.5 w-5.5 items-center justify-center rounded-full bg-crimson text-white shadow-xs transition-transform group-hover:scale-105 sm:h-7 sm:w-7"
            aria-hidden="true"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-saffron sm:h-2 sm:w-2" />
          </span>
          <span className="font-display text-[1.35rem] font-medium leading-none tracking-[-0.02em] text-foreground sm:text-[1.75rem]">
            Samagri
          </span>
          <span className="hidden border-l border-border pl-2.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-muted sm:inline">
            Puja Essentials
          </span>
        </Link>

        <nav className="hidden items-center gap-8 text-[14px] font-medium md:flex">
          <Suspense fallback={<StaticNavLinksFallback />}>
            <ActiveNavLinks />
          </Suspense>
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2.5">
          <Link
            href="/account"
            className="inline-flex h-8 items-center gap-1.5 rounded-full border border-border bg-card px-2.5 text-xs font-medium text-secondary transition-colors hover:border-foreground/25 hover:bg-surface hover:text-foreground sm:h-10 sm:gap-2 sm:px-4 sm:text-[13px]"
          >
            <User className="h-3.5 w-3.5 text-saffron sm:h-4 sm:w-4" />
            <span className="hidden sm:inline">Account</span>
          </Link>
          <Link
            href="/cart"
            className="inline-flex h-8 items-center gap-1.5 rounded-full border border-border bg-card px-2.5 text-xs font-medium text-foreground transition-colors hover:border-crimson/40 hover:bg-crimson-soft/40 sm:h-10 sm:gap-2 sm:px-4 sm:text-[13px]"
          >
            <ShoppingBag className="h-3.5 w-3.5 text-crimson sm:h-4 sm:w-4" />
            <span className="hidden sm:inline">Cart</span>
            <span
              className={`inline-flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-semibold tabular-nums sm:h-5 sm:min-w-5 sm:px-1.5 sm:text-[11px] ${
                cart.itemCount > 0
                  ? "bg-crimson text-white"
                  : "bg-surface text-secondary"
              }`}
            >
              {cart.itemCount}
            </span>
          </Link>
        </div>
      </Container>
    </header>
  );
}
