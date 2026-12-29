import { createSupabaseServerClient } from "@/lib/supabase/server";
import type {
  CatalogFilter,
  Category,
  Product,
  ProductInsert,
  ProductUpdate,
} from "@/types";

export const catalogService = {
  async listCategories(onlyActive = true): Promise<Category[]> {
    const supabase = await createSupabaseServerClient();
    let query = supabase
      .from("categories")
      .select("*")
      .order("sort_order", { ascending: true });

    if (onlyActive) {
      query = query.eq("is_active", true);
    }

    const { data, error } = await query;
    if (error) throw new Error(`Failed to fetch categories: ${error.message}`);
    return data ?? [];
  },

  async listProducts(filter: CatalogFilter = {}): Promise<Product[]> {
    const supabase = await createSupabaseServerClient();
    let query = supabase.from("products").select("*").order("name");

    if (filter.onlyActive ?? true) {
      query = query.eq("is_active", true);
    }
    if (filter.onlyIndividual) {
      query = query.eq("is_sold_individually", true);
    }
    if (filter.search) {
      query = query.ilike("name", `%${filter.search}%`);
    }

    const { data, error } = await query;
    if (error) throw new Error(`Failed to fetch products: ${error.message}`);
    return data ?? [];
  },

  async getProductBySlug(slug: string): Promise<Product | null> {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("slug", slug)
      .maybeSingle();

    if (error) throw new Error(`Failed to fetch product: ${error.message}`);
    return data;
  },

  async createProduct(input: ProductInsert): Promise<Product> {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("products")
      .insert(input)
      .select("*")
      .single();

    if (error) throw new Error(`Failed to create product: ${error.message}`);
    return data;
  },

  async updateProduct(id: string, input: ProductUpdate): Promise<Product> {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("products")
      .update(input)
      .eq("id", id)
      .select("*")
      .single();

    if (error) throw new Error(`Failed to update product: ${error.message}`);
    return data;
  },
};
