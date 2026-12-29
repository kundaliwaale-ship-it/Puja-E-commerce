"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  Input,
} from "@/components/ui";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { formatInrFromPaise } from "@/lib/utils";
import type { Address, Order } from "@/types";

interface AccountClientProps {
  email: string;
  fullName: string | null;
  initialAddresses: Address[];
  orders: Order[];
}

export function AccountClient({
  email,
  fullName,
  initialAddresses,
  orders,
}: AccountClientProps) {
  const router = useRouter();
  const [addresses, setAddresses] = useState(initialAddresses);
  const [showForm, setShowForm] = useState(false);
  const [recipientName, setRecipientName] = useState(fullName ?? "");
  const [phone, setPhone] = useState("");
  const [line1, setLine1] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSignOut() {
    const supabase = createSupabaseBrowserClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  async function handleAddAddress(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      const { data } = await supabase
        .from("addresses")
        .insert({
          user_id: user.id,
          recipient_name: recipientName,
          phone,
          line1,
          city,
          state,
          postal_code: postalCode,
          country: "India",
        })
        .select("*")
        .single();

      if (data) {
        setAddresses((prev) => [data, ...prev]);
        setShowForm(false);
        setLine1("");
        setCity("");
        setState("");
        setPostalCode("");
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteAddress(id: string) {
    const supabase = createSupabaseBrowserClient();
    await supabase.from("addresses").delete().eq("id", id);
    setAddresses((prev) => prev.filter((a) => a.id !== id));
  }

  return (
    <div className="space-y-8">
      <Card className="bg-surface">
        <CardContent className="flex flex-wrap items-center justify-between gap-4 p-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">
              Signed In As
            </p>
            <h1 className="font-display text-3xl font-semibold text-foreground">
              {fullName || email}
            </h1>
            <p className="text-xs text-secondary">{email}</p>
          </div>
          <Button variant="outline" size="sm" onClick={handleSignOut}>
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </Button>
        </CardContent>
      </Card>

      <div className="grid gap-8 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <h2 className="font-display text-2xl font-semibold text-foreground">
              Saved Addresses
            </h2>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setShowForm((s) => !s)}
            >
              <Plus className="h-3.5 w-3.5" />
              Add Address
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            {showForm ? (
              <form
                onSubmit={handleAddAddress}
                className="space-y-3 rounded-lg border border-border bg-elevated p-4"
              >
                <Input
                  id="addrRecipient"
                  label="Recipient Name"
                  required
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                />
                <Input
                  id="addrPhone"
                  label="Phone"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
                <Input
                  id="addrLine1"
                  label="Address Line 1"
                  required
                  value={line1}
                  onChange={(e) => setLine1(e.target.value)}
                />
                <div className="grid grid-cols-3 gap-2">
                  <Input
                    id="addrCity"
                    label="City"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                  />
                  <Input
                    id="addrState"
                    label="State"
                    required
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                  />
                  <Input
                    id="addrPin"
                    label="PIN"
                    required
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                  />
                </div>
                <Button type="submit" size="sm" disabled={saving}>
                  {saving ? "Saving..." : "Save Address"}
                </Button>
              </form>
            ) : null}

            {addresses.length === 0 ? (
              <p className="text-sm text-muted">No saved addresses yet.</p>
            ) : (
              <div className="space-y-3">
                {addresses.map((addr) => (
                  <div
                    key={addr.id}
                    className="flex items-start justify-between gap-3 rounded-lg border border-border p-3.5 text-xs"
                  >
                    <div className="space-y-0.5 text-secondary">
                      <p className="font-semibold text-foreground">
                        {addr.recipient_name} · {addr.phone}
                      </p>
                      <p>{addr.line1}</p>
                      <p>
                        {addr.city}, {addr.state} — {addr.postal_code}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteAddress(addr.id)}
                      className="text-muted hover:text-danger cursor-pointer"
                      aria-label="Delete address"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <h2 className="font-display text-2xl font-semibold text-foreground">
              Order History
            </h2>
          </CardHeader>
          <CardContent>
            {orders.length === 0 ? (
              <p className="text-sm text-muted">
                You have not placed any orders yet.
              </p>
            ) : (
              <div className="space-y-3">
                {orders.map((order) => (
                  <Link
                    key={order.id}
                    href={`/orders/${order.id}`}
                    className="flex items-center justify-between gap-3 rounded-lg border border-border p-3.5 transition-colors hover:bg-surface"
                  >
                    <div>
                      <p className="text-sm font-semibold text-foreground">
                        {order.order_number}
                      </p>
                      <p className="text-xs text-muted">
                        {new Date(order.created_at).toLocaleDateString("en-IN")}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge tone="saffron">{order.status}</Badge>
                      <span className="text-sm font-semibold text-foreground">
                        {formatInrFromPaise(order.total_paise)}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
