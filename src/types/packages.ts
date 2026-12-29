import type { Product } from "@/types/catalog";
import type { Database } from "@/types/database";

export type PujaPackage = Database["public"]["Tables"]["puja_packages"]["Row"];
export type PujaPackageInsert =
  Database["public"]["Tables"]["puja_packages"]["Insert"];
export type PujaPackageUpdate =
  Database["public"]["Tables"]["puja_packages"]["Update"];

export type PackageItem = Database["public"]["Tables"]["package_items"]["Row"];
export type PackageItemInsert =
  Database["public"]["Tables"]["package_items"]["Insert"];
export type PackageItemUpdate =
  Database["public"]["Tables"]["package_items"]["Update"];

export interface PackageItemWithProduct extends PackageItem {
  product: Product;
}

export interface PujaPackageWithComposition extends PujaPackage {
  items: PackageItemWithProduct[];
}

export interface PackageFilter {
  pujaType?: string;
  onlyActive?: boolean;
  onlyFeatured?: boolean;
}
