"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  Input,
} from "@/components/ui";
import { formatInrFromPaise } from "@/lib/utils";
import type { Category, Product } from "@/types";

interface ProductsClientProps {
  initialCategories: Category[];
  initialProducts: Product[];
}

export function ProductsClient({
  initialCategories,
  initialProducts,
}: ProductsClientProps) {
  const [categories, setCategories] = useState(initialCategories);
  const [products, setProducts] = useState(initialProducts);
  const [catName, setCatName] = useState("");
  const [showProdForm, setShowProdForm] = useState(false);

  const [sku, setSku] = useState("");
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [unitLabel, setUnitLabel] = useState("1 unit");
  const [priceInr, setPriceInr] = useState("");
  const [description, setDescription] = useState("");
  const [isSoldIndividually, setIsSoldIndividually] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function autoSlug(value: string) {
    return value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  }

  async function handleAddCategory(e: React.FormEvent) {
    e.preventDefault();
    if (!catName.trim()) return;
    setError(null);
    const res = await fetch("/api/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: catName, slug: autoSlug(catName) }),
    });
    const data = (await res.json()) as Category & { error?: string };
    if (!res.ok) {
      setError(data.error ?? "Failed to create category");
      return;
    }
    setCategories((prev) => [...prev, data]);
    setCatName("");
  }

  async function handleAddProduct(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const res = await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sku,
          name,
          slug: slug || autoSlug(name),
          categoryId: categoryId || null,
          unitLabel,
          priceInr: Number(priceInr),
          description,
          isSoldIndividually,
          isActive: true,
        }),
      });
      const data = (await res.json()) as Product & { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Failed to create product");
        return;
      }
      setProducts((prev) => [data, ...prev]);
      setSku("");
      setName("");
      setSlug("");
      setUnitLabel("1 unit");
      setPriceInr("");
      setDescription("");
      setShowProdForm(false);
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleActive(product: Product) {
    const res = await fetch(`/api/admin/products/${product.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !product.is_active }),
    });
    if (res.ok) {
      const updated = (await res.json()) as Product;
      setProducts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    }
  }

  async function handleDelete(id: string) {
    setError(null);
    const res = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
    if (!res.ok) {
      const body = (await res.json().catch(() => ({}))) as { error?: string };
      setError(
        body.error ??
          "Could not delete product (it may be referenced inside a puja package)."
      );
      return;
    }
    setProducts((prev) => prev.filter((p) => p.id !== id));
  }

  const categoryMap = new Map(categories.map((c) => [c.id, c.name]));

  return (
    <div className="space-y-8">
      {error ? (
        <div className="rounded-xl bg-danger-soft px-4 py-3 text-sm text-danger">
          {error}
        </div>
      ) : null}

      <Card>
        <CardHeader>
          <h2 className="font-display text-xl font-medium text-foreground">
            Categories
          </h2>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {categories.length === 0 ? (
              <p className="text-xs text-muted">No categories yet.</p>
            ) : (
              categories.map((c) => (
                <Badge key={c.id} tone="neutral">
                  {c.name}
                </Badge>
              ))
            )}
          </div>
          <form onSubmit={handleAddCategory} className="flex flex-wrap gap-2">
            <input
              type="text"
              value={catName}
              onChange={(e) => setCatName(e.target.value)}
              placeholder="New category name"
              className="h-9 rounded-lg border border-border bg-card px-3 text-sm focus:border-crimson focus:outline-none"
            />
            <Button type="submit" size="sm" variant="outline">
              <Plus className="h-3.5 w-3.5" />
              Add Category
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="flex items-center justify-between">
        <h2 className="font-display text-2xl font-medium text-foreground">
          Products ({products.length})
        </h2>
        <Button size="sm" onClick={() => setShowProdForm((s) => !s)}>
          <Plus className="h-4 w-4" />
          New Product
        </Button>
      </div>

      {showProdForm ? (
        <Card>
          <CardHeader>
            <h3 className="font-display text-xl font-medium text-foreground">
              Add Individual Product
            </h3>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={handleAddProduct}
              className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
            >
              <Input
                id="prodSku"
                label="SKU"
                required
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                placeholder="SKU-CAMPHOR-100G"
              />
              <Input
                id="prodName"
                label="Product Name"
                required
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (!slug) setSlug(autoSlug(e.target.value));
                }}
              />
              <Input
                id="prodSlug"
                label="Slug"
                required
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
              />
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="prodCat"
                  className="text-xs font-medium uppercase tracking-wider text-secondary"
                >
                  Category
                </label>
                <select
                  id="prodCat"
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="h-10 rounded-lg border border-border bg-card px-3 text-sm focus:border-crimson focus:outline-none"
                >
                  <option value="">None</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <Input
                id="prodUnit"
                label="Unit Label"
                required
                value={unitLabel}
                onChange={(e) => setUnitLabel(e.target.value)}
                placeholder="100 gm / 1 pack"
              />
              <Input
                id="prodPrice"
                label="Price (INR)"
                type="number"
                step="0.01"
                min="0"
                required
                value={priceInr}
                onChange={(e) => setPriceInr(e.target.value)}
              />
              <div className="sm:col-span-2 lg:col-span-3">
                <Input
                  id="prodDesc"
                  label="Description (Optional)"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
              <label className="inline-flex items-center gap-2 text-sm text-secondary">
                <input
                  type="checkbox"
                  checked={isSoldIndividually}
                  onChange={(e) => setIsSoldIndividually(e.target.checked)}
                />
                Sold individually on storefront
              </label>
              <div className="flex items-center gap-2 sm:col-span-2 lg:col-span-2 lg:justify-end">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setShowProdForm(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={saving}>
                  {saving ? "Saving..." : "Create Product"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardContent className="p-0">
          {products.length === 0 ? (
            <p className="p-8 text-sm text-muted">
              No products yet. Create your first product to manage inventory and
              compose puja packages.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-border bg-surface/60 text-[11px] font-semibold uppercase tracking-wider text-muted">
                    <th className="px-5 py-3">SKU</th>
                    <th className="px-5 py-3">Name</th>
                    <th className="px-5 py-3">Category</th>
                    <th className="px-5 py-3">Unit</th>
                    <th className="px-5 py-3 text-right">Price</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/70">
                  {products.map((prod) => (
                    <tr key={prod.id}>
                      <td className="px-5 py-3 font-mono text-xs text-secondary">
                        {prod.sku}
                      </td>
                      <td className="px-5 py-3 font-medium text-foreground">
                        {prod.name}
                      </td>
                      <td className="px-5 py-3 text-xs text-secondary">
                        {prod.category_id
                          ? categoryMap.get(prod.category_id) ?? "—"
                          : "—"}
                      </td>
                      <td className="px-5 py-3 text-xs text-secondary">
                        {prod.unit_label}
                      </td>
                      <td className="px-5 py-3 text-right font-semibold tabular-nums">
                        {formatInrFromPaise(prod.price_paise)}
                      </td>
                      <td className="px-5 py-3">
                        <button
                          type="button"
                          onClick={() => handleToggleActive(prod)}
                          className="cursor-pointer"
                        >
                          <Badge tone={prod.is_active ? "success" : "neutral"}>
                            {prod.is_active ? "Active" : "Hidden"}
                          </Badge>
                        </button>
                      </td>
                      <td className="px-5 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleDelete(prod.id)}
                          className="p-1.5 text-muted hover:text-danger cursor-pointer"
                          aria-label="Delete product"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
