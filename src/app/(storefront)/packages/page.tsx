import { Suspense } from "react";
import { Package } from "lucide-react";
import { Card, CardContent, Container, SectionHeader } from "@/components/ui";
import { PackageCard } from "@/components/storefront/package-card";
import { storefrontDataService } from "@/services";

async function PackagesCatalog() {
  const { packages } = await storefrontDataService.listPackagesWithStats();

  if (packages.length === 0) {
    return (
      <Card className="bg-surface">
        <CardContent className="flex flex-col items-start gap-3 p-8">
          <Package className="h-8 w-8 text-saffron" />
          <p className="font-display text-2xl font-semibold text-foreground">
            No Puja Packages Found
          </p>
          <p className="text-sm text-secondary">
            Puja packages will appear here once published from the catalog.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
      {packages.map((pkg) => (
        <PackageCard
          key={pkg.id}
          pkg={pkg}
          availableCount={pkg.availableCount}
          itemCount={pkg.itemCount}
        />
      ))}
    </div>
  );
}

export default function PackagesPage() {
  return (
    <div className="relative overflow-hidden bg-surface/55 py-7 sm:py-12">
      <div
        className="pointer-events-none absolute -top-24 left-1/4 h-80 w-80 rounded-full bg-crimson/[0.08] blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute top-40 right-1/4 h-80 w-80 rounded-full bg-saffron/[0.1] blur-3xl"
        aria-hidden="true"
      />
      <Container className="relative space-y-5 sm:space-y-8">
        <SectionHeader
          eyebrow="Complete Ceremony Kits"
          title="Puja Packages"
          description="Select a puja to inspect every included samagri item, check live kit availability, and optionally add extra items."
        />
        <Suspense
          fallback={
            <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="h-52 animate-pulse rounded-2xl border border-white/80 bg-white/60 sm:h-64"
                />
              ))}
            </div>
          }
        >
          <PackagesCatalog />
        </Suspense>
      </Container>
    </div>
  );
}
