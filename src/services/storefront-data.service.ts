import { createSupabasePublicClient } from "@/lib/supabase/public";
import type { Category, InventoryRecord, PackageItem, Product, PujaPackage } from "@/types";

export interface EnrichedPackage extends PujaPackage {
  availableCount: number;
  itemCount: number;
}

export interface EnrichedProduct extends Product {
  availableQty: number;
}

function buildInventoryMap(
  rows: Array<Pick<InventoryRecord, "product_id" | "quantity_on_hand" | "quantity_reserved">>
): Map<string, Pick<InventoryRecord, "product_id" | "quantity_on_hand" | "quantity_reserved">> {
  const map = new Map<
    string,
    Pick<InventoryRecord, "product_id" | "quantity_on_hand" | "quantity_reserved">
  >();
  for (const row of rows) {
    map.set(row.product_id, row);
  }
  return map;
}

function computeProductAvailable(
  inv?: Pick<InventoryRecord, "quantity_on_hand" | "quantity_reserved">
): number {
  if (!inv) return 0;
  return Math.max(0, inv.quantity_on_hand - inv.quantity_reserved);
}

/**
 * Matches PostgreSQL `get_package_availability()` formula in memory
 * using batched `package_items` + `inventory` rows (eliminates N+1 RPCs).
 */
export function computePackageAvailabilityFromMaps(
  pkg: Pick<PujaPackage, "id" | "is_active">,
  items: Array<Pick<PackageItem, "product_id" | "quantity" | "is_optional">>,
  inventoryMap: Map<
    string,
    Pick<InventoryRecord, "product_id" | "quantity_on_hand" | "quantity_reserved">
  >,
  activeProductIds?: Set<string>
): number {
  if (!pkg.is_active) return 0;
  const required = items.filter((i) => !i.is_optional);
  if (required.length === 0) return 0;

  let minKits = Infinity;
  for (const item of required) {
    if (activeProductIds && !activeProductIds.has(item.product_id)) {
      return 0;
    }
    const available = computeProductAvailable(inventoryMap.get(item.product_id));
    const buildable = Math.floor(available / item.quantity);
    if (buildable < minKits) minKits = buildable;
  }

  return Number.isFinite(minKits) ? minKits : 0;
}

/**
 * Batched storefront queries: replaces 15-38 N+1 HTTP calls with 3-4 parallel queries.
 */
export const storefrontDataService = {
  async listPackagesWithStats(options?: {
    featuredFirst?: boolean;
    limit?: number;
  }): Promise<{ packages: EnrichedPackage[]; totalCount: number }> {
    const supabase = createSupabasePublicClient();

    const [{ data: pkgRows, error: pkgErr }, { data: itemRows }, { data: invRows }, { data: activeProds }] =
      await Promise.all([
        supabase
          .from("puja_packages")
          .select("*")
          .eq("is_active", true)
          .order("name"),
        supabase
          .from("package_items")
          .select("package_id, product_id, quantity, is_optional"),
        supabase
          .from("inventory")
          .select("product_id, quantity_on_hand, quantity_reserved"),
        supabase.from("products").select("id").eq("is_active", true),
      ]);

    if (pkgErr) {
      throw new Error(`Failed to load puja packages: ${pkgErr.message}`);
    }

    const allPackages = pkgRows ?? [];
    const totalCount = allPackages.length;
    const sorted = options?.featuredFirst
      ? [...allPackages].sort(
          (a, b) => Number(b.is_featured) - Number(a.is_featured)
        )
      : allPackages;
    const sliced = options?.limit ? sorted.slice(0, options.limit) : sorted;

    const itemsByPackage = new Map<
      string,
      Array<Pick<PackageItem, "package_id" | "product_id" | "quantity" | "is_optional">>
    >();
    for (const item of itemRows ?? []) {
      const list = itemsByPackage.get(item.package_id) ?? [];
      list.push(item);
      itemsByPackage.set(item.package_id, list);
    }

    const inventoryMap = buildInventoryMap(invRows ?? []);
    const activeProductIds = new Set((activeProds ?? []).map((p) => p.id));

    const enriched: EnrichedPackage[] = sliced.map((pkg) => {
      const items = itemsByPackage.get(pkg.id) ?? [];
      return {
        ...pkg,
        itemCount: items.length,
        availableCount: computePackageAvailabilityFromMaps(
          pkg,
          items,
          inventoryMap,
          activeProductIds
        ),
      };
    });

    return { packages: enriched, totalCount };
  },

  async listProductsWithStock(options?: {
    categorySlug?: string;
    search?: string;
    limit?: number;
  }): Promise<{
    categories: Category[];
    products: EnrichedProduct[];
    totalCount: number;
  }> {
    const supabase = createSupabasePublicClient();

    let prodQuery = supabase
      .from("products")
      .select("*")
      .eq("is_active", true)
      .eq("is_sold_individually", true)
      .order("name");

    if (options?.search?.trim()) {
      prodQuery = prodQuery.ilike("name", `%${options.search.trim()}%`);
    }

    const [{ data: catRows }, { data: prodRows, error: prodErr }, { data: invRows }] =
      await Promise.all([
        supabase
          .from("categories")
          .select("*")
          .eq("is_active", true)
          .order("sort_order", { ascending: true }),
        prodQuery,
        supabase
          .from("inventory")
          .select("product_id, quantity_on_hand, quantity_reserved"),
      ]);

    if (prodErr) {
      throw new Error(`Failed to load products: ${prodErr.message}`);
    }

    const categories = catRows ?? [];
    const activeCategory = options?.categorySlug
      ? categories.find((c) => c.slug === options.categorySlug)
      : undefined;

    const filtered = activeCategory
      ? (prodRows ?? []).filter((p) => p.category_id === activeCategory.id)
      : prodRows ?? [];

    const totalCount = filtered.length;
    const sliced = options?.limit ? filtered.slice(0, options.limit) : filtered;
    const inventoryMap = buildInventoryMap(invRows ?? []);

    const enriched: EnrichedProduct[] = sliced.map((prod) => ({
      ...prod,
      availableQty: computeProductAvailable(inventoryMap.get(prod.id)),
    }));

    return { categories, products: enriched, totalCount };
  },

  async getPackageDetailBySlug(slug: string): Promise<{
    pkg: PujaPackage;
    composition: PackageItem[];
    productsById: Map<string, Product>;
    availableCount: number;
    extraProducts: Product[];
  } | null> {
    const supabase = createSupabasePublicClient();
    const { data: pkg, error } = await supabase
      .from("puja_packages")
      .select("*")
      .eq("slug", slug)
      .eq("is_active", true)
      .maybeSingle();

    if (error) throw new Error(`Failed to load puja package: ${error.message}`);
    if (!pkg) return null;

    const [{ data: composition }, { data: allProducts }, { data: invRows }] =
      await Promise.all([
        supabase
          .from("package_items")
          .select("*")
          .eq("package_id", pkg.id)
          .order("sort_order", { ascending: true }),
        supabase
          .from("products")
          .select("*")
          .eq("is_active", true)
          .order("name"),
        supabase
          .from("inventory")
          .select("product_id, quantity_on_hand, quantity_reserved"),
      ]);

    const products = allProducts ?? [];
    const productsById = new Map(products.map((p) => [p.id, p]));
    const activeProductIds = new Set(products.map((p) => p.id));
    const inventoryMap = buildInventoryMap(invRows ?? []);
    const compList = composition ?? [];

    return {
      pkg,
      composition: compList,
      productsById,
      availableCount: computePackageAvailabilityFromMaps(
        pkg,
        compList,
        inventoryMap,
        activeProductIds
      ),
      extraProducts: products.filter((p) => p.is_sold_individually),
    };
  },

  async getProductDetailBySlug(slug: string): Promise<{
    product: Product;
    availableQty: number;
  } | null> {
    const supabase = createSupabasePublicClient();
    const { data: product, error } = await supabase
      .from("products")
      .select("*")
      .eq("slug", slug)
      .eq("is_active", true)
      .maybeSingle();

    if (error) throw new Error(`Failed to load product: ${error.message}`);
    if (!product) return null;

    const { data: inv } = await supabase
      .from("inventory")
      .select("*")
      .eq("product_id", product.id)
      .maybeSingle();

    return {
      product,
      availableQty: computeProductAvailable(inv ?? undefined),
    };
  },
};
