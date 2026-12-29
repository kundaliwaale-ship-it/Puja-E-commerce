"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Plus, Trash2 } from "lucide-react";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  Input,
} from "@/components/ui";
import { formatInrFromPaise } from "@/lib/utils";
import type { PujaPackage } from "@/types";

export function PackagesClient({
  initialPackages,
  availabilityMap,
}: {
  initialPackages: PujaPackage[];
  availabilityMap: Record<string, number>;
}) {
  const [packages, setPackages] = useState(initialPackages);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [pujaType, setPujaType] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [description, setDescription] = useState("");
  const [priceInr, setPriceInr] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function autoSlug(value: string) {
    return value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const res = await fetch("/api/admin/packages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          slug: slug || autoSlug(name),
          pujaType,
          subtitle,
          description,
          priceInr: Number(priceInr),
          isActive: true,
        }),
      });
      const data = (await res.json()) as PujaPackage & { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Failed to create puja package");
        return;
      }
      setPackages((prev) => [data, ...prev]);
      setName("");
      setSlug("");
      setPujaType("");
      setSubtitle("");
      setDescription("");
      setPriceInr("");
      setShowForm(false);
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleActive(pkg: PujaPackage) {
    const res = await fetch(`/api/admin/packages/${pkg.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !pkg.is_active }),
    });
    if (res.ok) {
      const updated = (await res.json()) as PujaPackage;
      setPackages((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    }
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/admin/packages/${id}`, { method: "DELETE" });
    if (res.ok) {
      setPackages((prev) => prev.filter((p) => p.id !== id));
    }
  }

  return (
    <div className="space-y-6">
      {error ? (
        <div className="rounded-xl bg-danger-soft px-4 py-3 text-sm text-danger">
          {error}
        </div>
      ) : null}

      <div className="flex items-center justify-between">
        <h2 className="font-display text-2xl font-medium text-foreground">
          All Packages ({packages.length})
        </h2>
        <Button size="sm" onClick={() => setShowForm((s) => !s)}>
          <Plus className="h-4 w-4" />
          New Puja Package
        </Button>
      </div>

      {showForm ? (
        <Card>
          <CardHeader>
            <h3 className="font-display text-xl font-medium text-foreground">
              Create Puja Package
            </h3>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={handleCreate}
              className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
            >
              <Input
                id="pkgName"
                label="Package Name"
                required
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (!slug) setSlug(autoSlug(e.target.value));
                }}
              />
              <Input
                id="pkgSlug"
                label="Slug"
                required
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
              />
              <Input
                id="pkgType"
                label="Puja Type"
                required
                value={pujaType}
                onChange={(e) => setPujaType(e.target.value)}
                placeholder="Satyanarayan Puja"
              />
              <Input
                id="pkgPrice"
                label="Price (INR)"
                type="number"
                step="0.01"
                min="0"
                required
                value={priceInr}
                onChange={(e) => setPriceInr(e.target.value)}
              />
              <div className="sm:col-span-2">
                <Input
                  id="pkgSubtitle"
                  label="Subtitle (Optional)"
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                />
              </div>
              <div className="sm:col-span-2 lg:col-span-3">
                <Input
                  id="pkgDesc"
                  label="Description (Optional)"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
              <div className="flex items-center justify-end gap-2 sm:col-span-2 lg:col-span-3">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={saving}>
                  {saving ? "Creating..." : "Create Package"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      ) : null}

      <div className="grid gap-5 md:grid-cols-2">
        {packages.length === 0 ? (
          <Card className="md:col-span-2">
            <CardContent className="p-8 text-sm text-muted">
              No puja packages yet. Create a package, then add component
              products to compose it.
            </CardContent>
          </Card>
        ) : (
          packages.map((pkg) => {
            const avail = availabilityMap[pkg.id] ?? 0;
            return (
              <Card key={pkg.id} className="flex flex-col">
                <CardHeader className="flex flex-row items-start justify-between gap-3">
                  <div>
                    <Badge tone="crimson">{pkg.puja_type}</Badge>
                    <h3 className="mt-2 font-display text-2xl font-medium text-foreground">
                      {pkg.name}
                    </h3>
                    {pkg.subtitle ? (
                      <p className="text-xs text-muted">{pkg.subtitle}</p>
                    ) : null}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleActive(pkg)}
                    className="cursor-pointer"
                  >
                    <Badge tone={pkg.is_active ? "success" : "neutral"}>
                      {pkg.is_active ? "Active" : "Hidden"}
                    </Badge>
                  </button>
                </CardHeader>
                <CardContent className="mt-auto flex items-center justify-between gap-3 border-t border-border/60 pt-4">
                  <div className="space-y-0.5">
                    <p className="text-base font-semibold tabular-nums">
                      {formatInrFromPaise(pkg.price_paise)}
                    </p>
                    <p className="text-xs text-muted">
                      {avail} kits buildable from current stock
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link href={`/admin/packages/${pkg.id}`}>
                      <Button size="sm" variant="outline">
                        Compose Items
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Button>
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleDelete(pkg.id)}
                      className="p-2 text-muted hover:text-danger cursor-pointer"
                      aria-label="Delete package"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}
