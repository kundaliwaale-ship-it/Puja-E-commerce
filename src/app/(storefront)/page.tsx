import Link from "next/link";
import { Suspense } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Layers,
  Package,
  Sparkles,
} from "lucide-react";
import {
  Button,
  Card,
  CardContent,
  Container,
  SectionHeader,
} from "@/components/ui";
import { PackageCard } from "@/components/storefront/package-card";
import { ProductCard } from "@/components/storefront/product-card";
import { storefrontDataService } from "@/services";

const signaturePujas = [
  { label: "Satyanarayan Puja", slug: "satyanarayan-puja" },
  { label: "Bhoomi Pujan", slug: "bhoomi-pujan" },
  { label: "Griha Pravesh Havan", slug: "griha-pravesh-havan" },
  { label: "Lakshmi Puja", slug: "lakshmi-puja" },
  { label: "Ganesh Puja", slug: "ganesh-puja" },
];

const editorialPillars = [
  {
    step: "01",
    title: "Select Your Puja",
    description:
      "Choose a complete kit tailored to your specific ceremony, from everyday worship to milestone occasions.",
  },
  {
    step: "02",
    title: "Verified Composition",
    description:
      "Inspect every included samagri item and exact measurement before ordering, backed by live stock checks.",
  },
  {
    step: "03",
    title: "Add Extra Samagri",
    description:
      "Pair additional individual items directly with your puja package in a single, seamless order.",
  },
];

async function FeaturedPackagesSection() {
  const { packages: displayPackages, totalCount } =
    await storefrontDataService.listPackagesWithStats({
      featuredFirst: true,
      limit: 4,
    });

  if (displayPackages.length === 0) {
    return (
      <Card className="overflow-hidden border-border bg-card">
        <CardContent className="grid gap-8 p-8 sm:p-10 md:grid-cols-12 md:items-center">
          <div className="space-y-4 md:col-span-7">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-crimson-soft text-crimson">
              <Package className="h-5 w-5" />
            </div>
            <h3 className="font-display text-3xl font-medium tracking-[-0.02em] text-foreground">
              Curated Puja Kits,{" "}
              <span className="italic text-crimson">Preparing Soon</span>
            </h3>
            <p className="max-w-lg text-[15px] leading-relaxed text-secondary">
              Complete kits with verified item lists and live component stock
              will appear here once published to the catalog.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 md:col-span-5 md:justify-end">
            {signaturePujas.map((puja) => (
              <Link
                key={puja.slug}
                href={`/packages/${puja.slug}`}
                className="rounded-full border border-border bg-surface px-4 py-2 text-xs font-medium text-secondary transition-colors hover:border-crimson/35 hover:bg-crimson-soft/50 hover:text-crimson"
              >
                {puja.label}
              </Link>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-5 sm:space-y-7">
      <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
        {displayPackages.map((pkg) => (
          <PackageCard
            key={pkg.id}
            pkg={pkg}
            availableCount={pkg.availableCount}
            itemCount={pkg.itemCount}
          />
        ))}
      </div>
      {totalCount > 4 ? (
        <div className="flex justify-center">
          <Link href="/packages">
            <Button variant="outline" size="md">
              View More Packages ({totalCount - 4} more)
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      ) : null}
    </div>
  );
}

async function IndividualSamagriSection() {
  const { products: displayProducts, totalCount } =
    await storefrontDataService.listProductsWithStock({ limit: 6 });

  if (displayProducts.length === 0) {
    return (
      <Card className="border-border bg-elevated">
        <CardContent className="flex flex-col items-start justify-between gap-6 p-8 sm:p-10 md:flex-row md:items-center">
          <div className="space-y-3">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-saffron-soft text-saffron">
              <Sparkles className="h-5 w-5" />
            </div>
            <h3 className="font-display text-3xl font-medium tracking-[-0.02em] text-foreground">
              Individual Samagri Collection Ready
            </h3>
            <p className="max-w-lg text-[15px] leading-relaxed text-secondary">
              Standalone items — ready to order on their own or add alongside
              any complete puja package — will appear here once added.
            </p>
          </div>
          <Link href="/products">
            <Button variant="outline" size="lg">
              Visit Catalog
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-5 sm:space-y-7">
      <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-3">
        {displayProducts.map((prod) => (
          <ProductCard
            key={prod.id}
            product={prod}
            availableQty={prod.availableQty}
          />
        ))}
      </div>
      {totalCount > 6 ? (
        <div className="flex justify-center">
          <Link href="/products">
            <Button variant="outline" size="md">
              View More Samagri ({totalCount - 6} more)
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      ) : null}
    </div>
  );
}

export default function StorefrontHomePage() {
  return (
    <div>
      {/* Band 1: Full-Bleed Editorial Hero */}
      <section className="relative overflow-hidden border-b border-border bg-surface">
        <div
          className="pointer-events-none absolute -top-32 -right-32 h-[460px] w-[460px] rounded-full bg-saffron/[0.08] blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-40 -left-24 h-[380px] w-[380px] rounded-full bg-crimson/[0.06] blur-3xl"
          aria-hidden="true"
        />

        <Container className="relative py-10 sm:py-10 lg:py-11">
          <div className="grid items-center gap-12 sm:gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left Column: Typography & CTAs */}
            <div className="space-y-6 lg:col-span-7 lg:space-y-6">
              <p className="inline-flex items-center gap-2.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-crimson sm:gap-3 sm:text-[11px]">
                <span className="h-px w-6 bg-saffron sm:w-8" aria-hidden="true" />
                Curated Hindu Puja Essentials
              </p>

              <h1 className="font-display text-[2.25rem] font-medium leading-[1.08] tracking-[-0.028em] text-foreground sm:text-5xl lg:text-[3.85rem] lg:leading-[1.04]">
                Everything for a sacred ceremony,{" "}
                <span className="italic font-normal text-crimson">
                  in one complete kit.
                </span>
              </h1>

              <p className="max-w-xl text-[14.5px] leading-[1.7] text-secondary sm:text-[16px] sm:leading-[1.65]">
                Select your puja to receive every required samagri item neatly
                assembled with verified quantities — or add individual
                essentials alongside your package.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2 sm:pt-1">
                <Link href="/packages">
                  <Button size="lg">
                    Browse Puja Packages
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/products">
                  <Button variant="outline" size="lg">
                    <Layers className="h-4 w-4 text-saffron" />
                    Individual Samagri
                  </Button>
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5 border-t border-border/80 pt-5 text-[12px] font-medium text-secondary sm:gap-x-6 sm:gap-y-2 sm:pt-4 sm:text-[13px]">
                <span className="inline-flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-saffron" />
                  Complete Ceremony Kits
                </span>
                <span className="inline-flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-saffron" />
                  Exact Measurements
                </span>
                <span className="inline-flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-saffron" />
                  Live Component Stock
                </span>
              </div>
            </div>

            {/* Right Column: Editorial Ceremony Selector Card */}
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-[0_24px_60px_-28px_rgba(23,25,30,0.18)]">
                <div className="h-1.5 w-full bg-gradient-to-r from-crimson via-crimson to-saffron" />
                <div className="p-6 sm:p-7">
                  <div className="mb-4 flex items-baseline justify-between gap-4">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-saffron">
                        Signature Kits
                      </p>
                      <h2 className="mt-1 font-display text-[1.55rem] font-medium tracking-[-0.015em] text-foreground">
                        Choose Your Puja
                      </h2>
                    </div>
                    <span className="rounded-full bg-crimson-soft px-3 py-1 text-[11px] font-semibold text-crimson tabular-nums">
                      05 Kits
                    </span>
                  </div>

                  <div className="divide-y divide-border/80">
                    {signaturePujas.map((puja, idx) => (
                      <Link
                        key={puja.slug}
                        href={`/packages/${puja.slug}`}
                        className="group flex items-center justify-between py-2.5 transition-colors hover:text-crimson"
                      >
                        <div className="flex items-center gap-3.5">
                          <span className="font-display text-sm italic text-saffron tabular-nums">
                            0{idx + 1}
                          </span>
                          <span className="text-[15px] font-medium text-foreground transition-colors group-hover:text-crimson">
                            {puja.label}
                          </span>
                        </div>
                        <ArrowUpRight className="h-4 w-4 text-muted transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-crimson" />
                      </Link>
                    ))}
                  </div>

                  <div className="mt-4 flex items-center justify-between rounded-2xl bg-surface px-4 py-2.5 text-xs">
                    <span className="font-medium text-secondary">
                      Need single items or extras?
                    </span>
                    <Link
                      href="/products"
                      className="font-semibold text-crimson hover:underline"
                    >
                      Explore Samagri →
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* Band 2: Editorial 3-Pillar Workflow */}
      <section className="bg-background py-10 sm:py-16 md:py-24">
        <Container>
          <div className="divide-y divide-border/70 md:grid md:grid-cols-3 md:gap-0 md:divide-x md:divide-y-0 md:divide-border">
            {editorialPillars.map((pillar, idx) => (
              <div
                key={pillar.step}
                className={`flex items-start gap-3.5 py-4 first:pt-0 last:pb-0 md:block md:space-y-3.5 md:py-0 ${
                  idx === 0
                    ? "md:pr-10"
                    : idx === 1
                    ? "md:px-10"
                    : "md:pl-10"
                }`}
              >
                <span className="shrink-0 font-display text-2xl font-normal italic leading-none text-saffron md:text-4xl">
                  {pillar.step}
                </span>
                <div className="space-y-1 md:space-y-3">
                  <h3 className="font-display text-lg font-medium leading-tight tracking-[-0.015em] text-foreground md:text-2xl">
                    {pillar.title}
                  </h3>
                  <p className="text-[13px] leading-snug text-secondary md:text-[15px] md:leading-relaxed">
                    {pillar.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* Band 3: Puja Packages Showcase */}
      <section className="border-y border-border bg-elevated py-8 sm:py-16 md:py-20">
        <Container className="space-y-5 sm:space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-3 sm:gap-6">
            <SectionHeader
              eyebrow="Complete Kits"
              title="Puja Packages"
              description="Everything needed for your ceremony in one verified package, with live component availability."
            />
            <Link
              href="/packages"
              className="group inline-flex items-center gap-1.5 text-xs font-semibold text-crimson hover:underline sm:text-sm"
            >
              View all packages
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 sm:h-4 sm:w-4" />
            </Link>
          </div>

          <Suspense
            fallback={
              <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
                {[1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    className="h-52 animate-pulse rounded-2xl border border-border bg-card sm:h-64"
                  />
                ))}
              </div>
            }
          >
            <FeaturedPackagesSection />
          </Suspense>
        </Container>
      </section>

      {/* Band 4: Individual Samagri Showcase */}
      <section className="bg-background py-8 sm:py-16 md:py-20">
        <Container className="space-y-5 sm:space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-3 sm:gap-6">
            <SectionHeader
              eyebrow="Standalone & Extras"
              title="Individual Puja Samagri"
              description="Purchase individual items separately or pair them with any complete puja package."
            />
            <Link
              href="/products"
              className="group inline-flex items-center gap-1.5 text-xs font-semibold text-crimson hover:underline sm:text-sm"
            >
              View all samagri
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 sm:h-4 sm:w-4" />
            </Link>
          </div>

          <Suspense
            fallback={
              <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-3">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div
                    key={i}
                    className="h-32 animate-pulse rounded-2xl border border-border bg-surface sm:h-24"
                  />
                ))}
              </div>
            }
          >
            <IndividualSamagriSection />
          </Suspense>
        </Container>
      </section>

      {/* Band 5: Deep Kumkum Editorial Closing Banner */}
      <section className="pb-12 sm:pb-16 md:pb-24">
        <Container>
          <div className="relative overflow-hidden rounded-2xl bg-crimson px-5 py-9 text-white sm:rounded-3xl sm:px-14 sm:py-16">
            <div
              className="pointer-events-none absolute -right-20 -bottom-24 h-72 w-72 rounded-full bg-saffron/30 blur-3xl"
              aria-hidden="true"
            />
            <div className="relative flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center lg:gap-8">
              <div className="max-w-xl space-y-2.5 sm:space-y-3">
                <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-white/80 sm:text-[11px]">
                  Start With One Selection
                </p>
                <h2 className="font-display text-[1.7rem] font-medium leading-[1.12] tracking-[-0.02em] sm:text-[2.75rem]">
                  Prepare your next ceremony{" "}
                  <span className="italic font-normal text-saffron-soft">
                    without the guesswork.
                  </span>
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                <Link href="/packages">
                  <Button variant="secondary" size="lg">
                    Explore Puja Packages
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link
                  href="/products"
                  className="inline-flex h-10 items-center justify-center rounded-full border border-white/30 px-5 text-sm font-medium text-white transition-colors hover:bg-white/10 sm:h-12 sm:px-6 sm:text-[15px]"
                >
                  Shop Samagri
                </Link>
              </div>
            </div>
          </div>
        </Container>
      </section>
    </div>
  );
}
