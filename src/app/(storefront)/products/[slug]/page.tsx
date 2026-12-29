import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, Layers } from "lucide-react";
import { Badge, Container } from "@/components/ui";
import { ProductDetailClient } from "@/components/storefront/product-detail-client";
import { storefrontDataService } from "@/services";

async function ProductDetailContent({
  paramsPromise,
}: {
  paramsPromise: Promise<{ slug: string }>;
}) {
  const { slug } = await paramsPromise;
  const detail = await storefrontDataService.getProductDetailBySlug(slug);
  if (!detail) {
    notFound();
  }

  const { product, availableQty } = detail;

  return (
    <div className="space-y-8">
      <Link
        href="/products"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-secondary hover:text-foreground"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Individual Samagri
      </Link>

      <div className="grid gap-6 sm:gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="flex aspect-[4/3] items-center justify-center overflow-hidden rounded-2xl border border-border bg-surface sm:aspect-square">
            {product.image_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={product.image_url}
                alt={product.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <Layers className="h-12 w-12 text-saffron/70 sm:h-16 sm:w-16" />
            )}
          </div>
        </div>

        <div className="space-y-4 sm:space-y-6 lg:col-span-7">
          <div className="space-y-1.5 sm:space-y-2">
            <Badge tone="neutral">{product.unit_label}</Badge>
            <h1 className="font-display text-2xl font-semibold text-foreground sm:text-4xl">
              {product.name}
            </h1>
            {product.hindi_name ? (
              <p className="text-base font-medium text-secondary">
                {product.hindi_name}
              </p>
            ) : null}
            <p className="text-xs text-muted">SKU: {product.sku}</p>
          </div>

          {product.description ? (
            <p className="text-sm leading-relaxed text-secondary">
              {product.description}
            </p>
          ) : null}

          <ProductDetailClient product={product} availableQty={availableQty} />
        </div>
      </div>
    </div>
  );
}

export default function ProductDetailPage({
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
          <ProductDetailContent paramsPromise={params} />
        </Suspense>
      </Container>
    </div>
  );
}
