import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, Package } from "lucide-react";
import { Badge, Card, CardContent, CardHeader, Container } from "@/components/ui";
import { PackageDetailClient } from "@/components/storefront/package-detail-client";
import { storefrontDataService } from "@/services";

async function PackageDetailContent({
  paramsPromise,
}: {
  paramsPromise: Promise<{ slug: string }>;
}) {
  const { slug } = await paramsPromise;
  const detail = await storefrontDataService.getPackageDetailBySlug(slug);
  if (!detail) {
    notFound();
  }

  const { pkg, composition, productsById, availableCount, extraProducts } =
    detail;

  return (
    <div className="space-y-10">
      <Link
        href="/packages"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-secondary hover:text-foreground"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Puja Packages
      </Link>

      <div className="grid gap-6 sm:gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="flex aspect-[4/3] items-center justify-center overflow-hidden rounded-2xl border border-border bg-surface sm:aspect-square">
            {pkg.image_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={pkg.image_url}
                alt={pkg.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <Package className="h-12 w-12 text-saffron/70 sm:h-16 sm:w-16" />
            )}
          </div>
        </div>

        <div className="space-y-4 sm:space-y-6 lg:col-span-7">
          <div className="space-y-1.5 sm:space-y-2">
            <Badge tone="saffron">{pkg.puja_type}</Badge>
            <h1 className="font-display text-2xl font-semibold text-foreground sm:text-4xl">
              {pkg.name}
            </h1>
            {pkg.hindi_name ? (
              <p className="text-base font-medium text-secondary">
                {pkg.hindi_name}
              </p>
            ) : null}
            {pkg.subtitle ? (
              <p className="text-sm text-muted">{pkg.subtitle}</p>
            ) : null}
          </div>

          {pkg.description ? (
            <p className="text-sm leading-relaxed text-secondary">
              {pkg.description}
            </p>
          ) : null}

          <PackageDetailClient
            pkg={pkg}
            availableCount={availableCount}
            extraProducts={extraProducts}
          />
        </div>
      </div>

      <Card>
        <CardHeader className="space-y-2">
          <h2 className="font-display text-2xl font-semibold text-foreground">
            Included Samagri ({composition.length} items)
          </h2>
          {composition.some((c) =>
            c.notes?.startsWith("Temporary web-referenced")
          ) ? (
            <p className="rounded-lg bg-warning-soft px-3 py-2 text-xs text-warning">
              Note: Showing temporary reference composition — final items and
              quantities will be verified before launch.
            </p>
          ) : null}
        </CardHeader>
        <CardContent>
          {composition.length === 0 ? (
            <p className="text-sm text-muted">
              Package composition items have not been added yet.
            </p>
          ) : (
            <ul className="grid gap-x-8 gap-y-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {composition.map((item) => {
                const product = productsById.get(item.product_id);
                return (
                  <li
                    key={item.id}
                    className="flex items-baseline justify-between gap-2 text-sm"
                  >
                    <div className="flex min-w-0 items-baseline gap-2">
                      <span
                        className="mb-0.5 h-1.5 w-1.5 shrink-0 rounded-full bg-saffron"
                        aria-hidden="true"
                      />
                      <span className="truncate">
                        {product ? (
                          <Link
                            href={`/products/${product.slug}`}
                            className="font-medium text-foreground hover:text-crimson"
                          >
                            {product.name}
                          </Link>
                        ) : (
                          <span className="font-medium text-foreground">
                            Samagri Item
                          </span>
                        )}
                        {product?.hindi_name ? (
                          <span className="ml-1.5 text-xs text-muted">
                            ({product.hindi_name})
                          </span>
                        ) : null}
                      </span>
                    </div>
                    <span className="shrink-0 text-xs font-medium text-secondary tabular-nums">
                      {item.quantity} {item.measurement_unit}
                      {item.is_optional ? " · Opt." : ""}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default function PackageDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <div className="py-6 sm:py-12">
      <Container>
        <Suspense
          fallback={
            <div className="h-96 animate-pulse rounded-2xl border border-border bg-surface" />
          }
        >
          <PackageDetailContent paramsPromise={params} />
        </Suspense>
      </Container>
    </div>
  );
}
