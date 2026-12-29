import Link from "next/link";
import { Container } from "@/components/ui";

export function StorefrontFooter() {
  return (
    <footer className="mt-auto border-t border-border bg-surface">
      <Container className="py-8 sm:py-14">
        <div className="grid grid-cols-2 gap-7 md:grid-cols-12 md:gap-10">
          <div className="col-span-2 space-y-2.5 md:col-span-6 md:space-y-4">
            <Link href="/" className="inline-flex items-center gap-2">
              <span
                className="flex h-5 w-5 items-center justify-center rounded-full bg-crimson sm:h-6 sm:w-6"
                aria-hidden="true"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-saffron" />
              </span>
              <span className="font-display text-xl font-medium tracking-[-0.02em] text-foreground sm:text-2xl">
                Samagri
              </span>
            </Link>
            <p className="max-w-sm text-xs leading-relaxed text-secondary sm:text-sm">
              Thoughtfully curated complete Hindu puja packages and authentic
              individual samagri with live component availability.
            </p>
          </div>

          <div className="space-y-2.5 md:col-span-3 md:space-y-3">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted sm:text-[11px]">
              Explore
            </p>
            <ul className="space-y-2 text-xs text-secondary sm:space-y-2.5 sm:text-sm">
              <li>
                <Link
                  href="/packages"
                  className="transition-colors hover:text-crimson"
                >
                  Puja Packages
                </Link>
              </li>
              <li>
                <Link
                  href="/products"
                  className="transition-colors hover:text-crimson"
                >
                  Individual Samagri
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5 md:col-span-3 md:space-y-3">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted sm:text-[11px]">
              Account
            </p>
            <ul className="space-y-2 text-xs text-secondary sm:space-y-2.5 sm:text-sm">
              <li>
                <Link
                  href="/cart"
                  className="transition-colors hover:text-crimson"
                >
                  Shopping Cart
                </Link>
              </li>
              <li>
                <Link
                  href="/account"
                  className="transition-colors hover:text-crimson"
                >
                  Orders &amp; Addresses
                </Link>
              </li>
              <li>
                <Link
                  href="/login"
                  className="transition-colors hover:text-crimson"
                >
                  Sign In
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-2 border-t border-border pt-5 text-[11px] text-muted sm:mt-12 sm:flex-row sm:items-center sm:pt-6 sm:text-xs">
          <p>Samagri — Complete Puja Packages &amp; Essentials</p>
          <p className="flex items-center gap-2">
            <span
              className="h-1.5 w-1.5 rounded-full bg-saffron"
              aria-hidden="true"
            />
            Curated with precision
          </p>
        </div>
      </Container>
    </footer>
  );
}
