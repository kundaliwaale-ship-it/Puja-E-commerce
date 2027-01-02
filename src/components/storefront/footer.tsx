import Link from "next/link";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { Container } from "@/components/ui";
import { BUSINESS_INFO } from "@/lib/business-info";

export function StorefrontFooter() {
  return (
    <footer className="mt-auto border-t border-border bg-surface">
      <Container className="py-10 sm:py-14">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-12 md:gap-10">
          {/* Brand Column */}
          <div className="col-span-2 space-y-3 md:col-span-4 md:space-y-4">
            <Link href="/" className="inline-flex items-center gap-2">
              <span
                className="flex h-5 w-5 items-center justify-center rounded-full bg-crimson sm:h-6 sm:w-6"
                aria-hidden="true"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-saffron" />
              </span>
              <span className="font-display text-xl font-medium tracking-[-0.02em] text-foreground sm:text-2xl">
                {BUSINESS_INFO.brandName}
              </span>
            </Link>
            <p className="max-w-xs text-xs leading-relaxed text-secondary sm:text-sm">
              Thoughtfully curated complete Hindu puja packages and authentic
              individual samagri with live component availability.
            </p>
          </div>

          {/* Explore */}
          <div className="space-y-2.5 md:col-span-2 md:space-y-3">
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

          {/* Account */}
          <div className="space-y-2.5 md:col-span-2 md:space-y-3">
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

          {/* Contact & Address */}
          <div className="col-span-2 space-y-2.5 md:col-span-4 md:space-y-3">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted sm:text-[11px]">
              Contact &amp; Address
            </p>
            <ul className="space-y-2.5 text-xs text-secondary sm:text-sm">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-crimson sm:h-4 sm:w-4" />
                <span>
                  {BUSINESS_INFO.addressLine1},<br />
                  {BUSINESS_INFO.addressLine2}
                </span>
              </li>
              <li>
                <a
                  href={BUSINESS_INFO.phoneHref}
                  className="inline-flex items-center gap-2.5 transition-colors hover:text-crimson"
                >
                  <Phone className="h-3.5 w-3.5 shrink-0 text-saffron sm:h-4 sm:w-4" />
                  <span className="tabular-nums">{BUSINESS_INFO.phoneDisplay}</span>
                </a>
              </li>
              <li>
                <a
                  href={BUSINESS_INFO.emailHref}
                  className="inline-flex items-center gap-2.5 break-all transition-colors hover:text-crimson"
                >
                  <Mail className="h-3.5 w-3.5 shrink-0 text-saffron sm:h-4 sm:w-4" />
                  <span>{BUSINESS_INFO.email}</span>
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="h-3.5 w-3.5 shrink-0 text-crimson sm:h-4 sm:w-4" />
                <span>Open Daily: {BUSINESS_INFO.workingHours}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-2 border-t border-border pt-5 text-[11px] text-muted sm:mt-12 sm:flex-row sm:items-center sm:pt-6 sm:text-xs">
          <p>{BUSINESS_INFO.brandName} — Complete Puja Packages &amp; Essentials</p>
          <p className="flex items-center gap-2">
            <span
              className="h-1.5 w-1.5 rounded-full bg-saffron"
              aria-hidden="true"
            />
            Ranchi, Jharkhand
          </p>
        </div>
      </Container>
    </footer>
  );
}
