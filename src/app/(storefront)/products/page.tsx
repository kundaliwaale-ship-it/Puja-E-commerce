import Link from "next/link";
import { Suspense } from "react";
import { Layers } from "lucide-react";
import { Card, CardContent, Container, SectionHeader } from "@/components/ui";
import { ProductCard } from "@/components/storefront/product-card";
import { storefrontDataService } from "@/services";

async function ProductsCatalog({
  searchParamsPromise,
}: {
  searchParamsPromise: Promise<{ category?: string; q?: string }>;
}) {
  const { category, q } = await searchParamsPromise;
  const { categories, products } =
    await storefrontDataService.listProductsWithStock({
      categorySlug: category,
      search: q,
    });

  return (
    <div className="space-y-5 sm:space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-4">
        <div className="flex flex-nowrap gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
          <Link
            href="/products"
            className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
              !category
                ? "border-saffron bg-saffron text-white"
                : "border-border bg-card text-secondary hover:bg-surface"
            }`}
          >
            All Samagri
          </Link>
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/products?category=${encodeURIComponent(cat.slug)}`}
              className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                category === cat.slug
                  ? "border-saffron bg-saffron text-white"
                  : "border-border bg-card text-secondary hover:bg-surface"
              }`}
            >
              {cat.name}
            </Link>
          ))}
        </div>

        <form action="/products" method="get" className="flex items-center gap-2">
          {category ? (
            <input type="hidden" name="category" value={category} />
          ) : null}
          <input
            type="search"
            name="q"
            defaultValue={q ?? ""}
            placeholder="Search samagri..."
            className="h-9 flex-1 rounded-full border border-border bg-card px-3.5 text-sm text-foreground placeholder:text-muted focus:border-saffron focus:outline-none sm:flex-none"
          />
          <button
            type="submit"
            className="h-9 shrink-0 rounded-full border border-border bg-surface px-4 text-xs font-medium text-foreground hover:bg-card cursor-pointer"
          >
            Search
          </button>
        </form>
      </div>

      {products.length === 0 ? (
        <Card className="bg-surface">
          <CardContent className="flex flex-col items-start gap-3 p-8">
            <Layers className="h-8 w-8 text-saffron" />
            <p className="font-display text-2xl font-semibold text-foreground">
              No Individual Samagri Found
            </p>
            <p className="text-sm text-secondary">
              Try clearing your filter or check back once products are added.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-3">
          {products.map((prod) => (
            <ProductCard
              key={prod.id}
              product={prod}
              availableQty={prod.availableQty}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string }>;
}) {
  return (
    <div className="relative overflow-hidden bg-surface/55 py-7 sm:py-12">
      <div
        className="pointer-events-none absolute -top-24 right-1/4 h-80 w-80 rounded-full bg-saffron/[0.1] blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute top-40 left-1/4 h-80 w-80 rounded-full bg-crimson/[0.07] blur-3xl"
        aria-hidden="true"
      />
      <Container className="relative space-y-5 sm:space-y-8">
        <SectionHeader
          eyebrow="Puja Samagri"
          title="Individual Products"
          description="Purchase authentic individual puja items separately or replenish your essentials."
        />
        <Suspense
          fallback={
            <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div
                  key={i}
                  className="h-32 animate-pulse rounded-2xl border border-white/80 bg-white/60 sm:h-24"
                />
              ))}
            </div>
          }
        >
          <ProductsCatalog searchParamsPromise={searchParams} />
        </Suspense>
      </Container>
    </div>
  );
}
