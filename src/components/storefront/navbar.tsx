"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useState } from "react";
import { Menu, Phone, ShoppingBag, User, X } from "lucide-react";
import { Container } from "@/components/ui";
import { useCart } from "@/components/storefront/cart-provider";
import { BUSINESS_INFO } from "@/lib/business-info";

const navItems = [
  { label: "Home", href: "/" },
  { label: "Puja Packages", href: "/packages" },
  { label: "Individual Samagri", href: "/products" },
];

function ActiveNavLinks({
  mobile,
  onNavigate,
}: {
  mobile?: boolean;
  onNavigate?: () => void;
}) {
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
            onClick={onNavigate}
            className={
              mobile
                ? `rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                    active
                      ? "bg-crimson-soft text-crimson font-semibold"
                      : "text-foreground hover:bg-surface"
                  }`
                : `transition-colors hover:text-crimson ${
                    active ? "text-crimson font-semibold" : "text-secondary"
                  }`
            }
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
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 border-b border-border/80 bg-background/90 backdrop-blur-md">
      <div className="h-[2px] w-full bg-gradient-to-r from-crimson via-saffron to-crimson" />
      <Container className="flex h-13 items-center justify-between gap-3 sm:h-16 sm:gap-6">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMobileOpen((open) => !open)}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border bg-card text-foreground transition-colors hover:bg-surface md:hidden cursor-pointer"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? (
              <X className="h-4 w-4 text-crimson" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </button>

          <Link
            href="/"
            onClick={() => setMobileOpen(false)}
            className="group flex items-center gap-2 sm:gap-2.5"
          >
            <span
              className="flex h-5.5 w-5.5 items-center justify-center rounded-full bg-crimson text-white shadow-xs transition-transform group-hover:scale-105 sm:h-7 sm:w-7"
              aria-hidden="true"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-saffron sm:h-2 sm:w-2" />
            </span>
            <span className="font-display text-[1.35rem] font-medium leading-none tracking-[-0.02em] text-foreground sm:text-[1.75rem]">
              {BUSINESS_INFO.brandName}
            </span>
            <span className="hidden border-l border-border pl-2.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-muted sm:inline">
              Puja Essentials
            </span>
          </Link>
        </div>

        <nav className="hidden items-center gap-8 text-[14px] font-medium md:flex">
          <Suspense fallback={<StaticNavLinksFallback />}>
            <ActiveNavLinks />
          </Suspense>
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2.5">
          <Link
            href="/account"
            onClick={() => setMobileOpen(false)}
            className="inline-flex h-8 items-center gap-1.5 rounded-full border border-border bg-card px-2.5 text-xs font-medium text-secondary transition-colors hover:border-foreground/25 hover:bg-surface hover:text-foreground sm:h-10 sm:gap-2 sm:px-4 sm:text-[13px]"
          >
            <User className="h-3.5 w-3.5 text-saffron sm:h-4 sm:w-4" />
            <span className="hidden sm:inline">Account</span>
          </Link>
          <Link
            href="/cart"
            onClick={() => setMobileOpen(false)}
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

      {/* Mobile navigation dropdown */}
      {mobileOpen ? (
        <div className="border-t border-border/80 bg-white/95 backdrop-blur-md md:hidden">
          <Container className="flex flex-col gap-1 py-3">
            <Suspense fallback={<StaticNavLinksFallback />}>
              <ActiveNavLinks
                mobile
                onNavigate={() => setMobileOpen(false)}
              />
            </Suspense>
            <div className="mt-2 flex items-center justify-between border-t border-border/70 px-3.5 pt-3 pb-1 text-xs text-secondary">
              <a
                href={BUSINESS_INFO.phoneHref}
                className="inline-flex items-center gap-1.5 font-medium text-crimson"
              >
                <Phone className="h-3.5 w-3.5 text-saffron" />
                {BUSINESS_INFO.phoneDisplay}
              </a>
              <span className="text-[11px] text-muted">
                {BUSINESS_INFO.workingHours}
              </span>
            </div>
          </Container>
        </div>
      ) : null}
    </header>
  );
}
