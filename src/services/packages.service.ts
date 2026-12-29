import { createSupabaseServerClient } from "@/lib/supabase/server";
import type {
  PackageFilter,
  PackageItem,
  PackageItemInsert,
  PujaPackage,
  PujaPackageInsert,
  PujaPackageUpdate,
} from "@/types";

/**
 * Manages Puja Packages and their many-to-many composition with individual products.
 */
export const packagesService = {
  async listPackages(filter: PackageFilter = {}): Promise<PujaPackage[]> {
    const supabase = await createSupabaseServerClient();
    let query = supabase.from("puja_packages").select("*").order("name");

    if (filter.onlyActive ?? true) {
      query = query.eq("is_active", true);
    }
    if (filter.onlyFeatured) {
      query = query.eq("is_featured", true);
    }
    if (filter.pujaType) {
      query = query.eq("puja_type", filter.pujaType);
    }

    const { data, error } = await query;
    if (error) throw new Error(`Failed to fetch puja packages: ${error.message}`);
    return data ?? [];
  },

  async getPackageBySlug(slug: string): Promise<PujaPackage | null> {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("puja_packages")
      .select("*")
      .eq("slug", slug)
      .maybeSingle();

    if (error) throw new Error(`Failed to fetch puja package: ${error.message}`);
    return data;
  },

  async listPackageComposition(packageId: string): Promise<PackageItem[]> {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("package_items")
      .select("*")
      .eq("package_id", packageId)
      .order("sort_order", { ascending: true });

    if (error) {
      throw new Error(`Failed to fetch package composition: ${error.message}`);
    }
    return data ?? [];
  },

  async createPackage(input: PujaPackageInsert): Promise<PujaPackage> {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("puja_packages")
      .insert(input)
      .select("*")
      .single();

    if (error) throw new Error(`Failed to create puja package: ${error.message}`);
    return data;
  },

  async updatePackage(
    id: string,
    input: PujaPackageUpdate
  ): Promise<PujaPackage> {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("puja_packages")
      .update(input)
      .eq("id", id)
      .select("*")
      .single();

    if (error) throw new Error(`Failed to update puja package: ${error.message}`);
    return data;
  },

  async upsertPackageItem(input: PackageItemInsert): Promise<PackageItem> {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("package_items")
      .upsert(input, { onConflict: "package_id,product_id" })
      .select("*")
      .single();

    if (error) throw new Error(`Failed to save package item: ${error.message}`);
    return data;
  },

  async removePackageItem(packageId: string, productId: string): Promise<void> {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase
      .from("package_items")
      .delete()
      .eq("package_id", packageId)
      .eq("product_id", productId);

    if (error) throw new Error(`Failed to remove package item: ${error.message}`);
  },
};
