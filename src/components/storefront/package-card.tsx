import Link from "next/link";
import { ArrowRight, Package } from "lucide-react";
import { Badge } from "@/components/ui";
import { formatInrFromPaise } from "@/lib/utils";
import type { PujaPackage } from "@/types";

interface PackageCardProps {
  pkg: PujaPackage;
  availableCount?: number;
  itemCount?: number;
}

export function PackageCard({
  pkg,
  availableCount,
  itemCount,
}: PackageCardProps) {
  const inStock = availableCount === undefined ? true : availableCount > 0;

  return (
    <Link href={`/packages/${pkg.slug}`} className="group block h-full">
      <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-white/80 bg-white/65 text-foreground shadow-[0_8px_28px_-14px_rgba(23,25,30,0.14),inset_0_1px_0_rgba(255,255,255,0.95)] ring-1 ring-border/70 backdrop-blur-md transition-all duration-200 group-hover:-translate-y-1 group-hover:bg-white/85 group-hover:ring-crimson/35 group-hover:shadow-[0_18px_38px_-16px_rgba(162,0,33,0.18)]">
        <div className="relative flex h-24 items-center justify-center overflow-hidden bg-gradient-to-br from-surface/85 via-crimson-soft/35 to-saffron-soft/45 sm:h-36">
          {pkg.image_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={pkg.image_url}
              alt={pkg.name}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
            />
          ) : (
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/90 bg-white/75 shadow-sm backdrop-blur-md sm:h-12 sm:w-12 sm:rounded-2xl">
              <Package className="h-4 w-4 text-crimson sm:h-5 sm:w-5" />
            </div>
          )}
          <div className="absolute top-2 left-2 hidden sm:block sm:top-2.5 sm:left-2.5">
            <Badge
              tone="crimson"
              className="border border-white/90 bg-white/80 px-2 py-0.5 text-[10px] backdrop-blur-md"
            >
              {pkg.puja_type}
            </Badge>
          </div>
          {availableCount !== undefined ? (
            <div className="absolute top-1.5 right-1.5 sm:top-2.5 sm:right-2.5">
              <Badge
                tone={inStock ? "success" : "danger"}
                className="border border-white/90 bg-white/80 px-1.5 py-0.5 text-[9px] backdrop-blur-md sm:px-2 sm:text-[10px]"
              >
                {inStock ? `${availableCount} ready` : "Out"}
              </Badge>
            </div>
          ) : null}
        </div>

        <div className="flex flex-1 flex-col p-2.5 pb-2 sm:p-4 sm:pb-3">
          <h3 className="font-display text-[0.95rem] font-medium leading-tight tracking-[-0.015em] text-foreground transition-colors group-hover:text-crimson sm:text-[1.2rem] sm:leading-snug">
            {pkg.name}
          </h3>
          {pkg.hindi_name ? (
            <p className="mt-0.5 truncate text-[10px] font-medium text-muted sm:text-[11px]">
              {pkg.hindi_name}
            </p>
          ) : null}
          {itemCount !== undefined && itemCount > 0 ? (
            <p className="mt-1 text-[10px] font-medium text-secondary sm:mt-1.5 sm:text-[11px]">
              {itemCount} items included
            </p>
          ) : null}
        </div>

        <div className="mt-auto flex items-center justify-between border-t border-border/50 bg-white/40 px-2.5 py-2 sm:px-4 sm:py-3">
          <span className="text-[13px] font-semibold tabular-nums text-foreground sm:text-[15px]">
            {formatInrFromPaise(pkg.price_paise)}
          </span>
          <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-crimson sm:gap-1 sm:text-[11px]">
            View
            <ArrowRight className="h-2.5 w-2.5 transition-transform group-hover:translate-x-0.5 sm:h-3 sm:w-3" />
          </span>
        </div>
      </div>
    </Link>
  );
}
