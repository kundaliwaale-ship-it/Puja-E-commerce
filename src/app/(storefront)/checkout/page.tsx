"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  CheckCircle2,
  ChevronDown,
  Loader2,
  LocateFixed,
  MapPin,
  Tag,
  X,
} from "lucide-react";
import { GoogleSignInButton } from "@/components/auth/google-signin-button";
import { useCart } from "@/components/storefront/cart-provider";
import { Badge, Button, Container, Input, SectionHeader } from "@/components/ui";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { formatInrFromPaise } from "@/lib/utils";
import type { Address } from "@/types";

interface AppliedCoupon {
  code: string;
  discountPaise: number;
  description: string | null;
}

export default function CheckoutPage() {
  const router = useRouter();
  const { cart, refreshCart } = useCart();

  // Optional signed-in user & saved addresses
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [savedAddresses, setSavedAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string | "new">("new");
  const [saveAddress, setSaveAddress] = useState(true);

  // Core address fields (minimal by default)
  const [recipientName, setRecipientName] = useState("");
  const [phone, setPhone] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [line1, setLine1] = useState("");

  // Optional fields collapsed by default
  const [showExtras, setShowExtras] = useState(false);
  const [line2, setLine2] = useState("");
  const [landmark, setLandmark] = useState("");
  const [notes, setNotes] = useState("");

  // Location & PIN lookup state
  const [pinLoading, setPinLoading] = useState(false);
  const [pinStatus, setPinStatus] = useState<{
    type: "ok" | "error";
    text: string;
  } | null>(null);
  const [locating, setLocating] = useState(false);
  const [locationHint, setLocationHint] = useState<string | null>(null);

  // Coupon state
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<AppliedCoupon | null>(null);
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponError, setCouponError] = useState<string | null>(null);

  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Load signed-in user & saved addresses without forcing login
  useEffect(() => {
    let active = true;
    async function loadUserContext() {
      try {
        const supabase = createSupabaseBrowserClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!active || !user) return;

        setUserEmail(user.email ?? null);
        const [{ data: profile }, { data: addresses }] = await Promise.all([
          supabase
            .from("profiles")
            .select("full_name, phone")
            .eq("id", user.id)
            .maybeSingle(),
          supabase
            .from("addresses")
            .select("*")
            .eq("user_id", user.id)
            .order("is_default", { ascending: false })
            .order("created_at", { ascending: false }),
        ]);

        if (!active) return;

        if (profile?.full_name) {
          setRecipientName((prev) => prev || profile.full_name || "");
        }
        if (profile?.phone) {
          setPhone((prev) => prev || profile.phone || "");
        }

        const list = addresses ?? [];
        setSavedAddresses(list);
        if (list.length > 0) {
          const first = list[0];
          setSelectedAddressId(first.id);
          setRecipientName(first.recipient_name);
          setPhone(first.phone);
          setPostalCode(first.postal_code);
          setCity(first.city);
          setState(first.state);
          setLine1(first.line1);
          setLine2(first.line2 ?? "");
          setLandmark(first.landmark ?? "");
        }
      } catch {
        // Guest checkout remains available even if auth check fails
      }
    }
    void loadUserContext();
    return () => {
      active = false;
    };
  }, []);

  async function lookupPinCode(code: string) {
    setPinLoading(true);
    setPinStatus(null);
    try {
      const res = await fetch(`/api/location/pincode?code=${code}`);
      const data = (await res.json()) as {
        city?: string;
        state?: string;
        error?: string;
      };
      if (!res.ok || !data.city || !data.state) {
        setPinStatus({
          type: "error",
          text: data.error ?? "PIN not found — enter city & state manually.",
        });
        return;
      }
      setCity(data.city);
      setState(data.state);
      setPinStatus({
        type: "ok",
        text: `${data.city}, ${data.state}`,
      });
    } catch {
      setPinStatus({
        type: "error",
        text: "PIN lookup failed — enter city & state manually.",
      });
    } finally {
      setPinLoading(false);
    }
  }

  function selectSavedAddress(addr: Address) {
    setSelectedAddressId(addr.id);
    setRecipientName(addr.recipient_name);
    setPhone(addr.phone);
    setPostalCode(addr.postal_code);
    setCity(addr.city);
    setState(addr.state);
    setLine1(addr.line1);
    setLine2(addr.line2 ?? "");
    setLandmark(addr.landmark ?? "");
    setPinStatus(null);
    setLocationHint(null);
  }

  function switchToNewAddress() {
    setSelectedAddressId("new");
    setPostalCode("");
    setCity("");
    setState("");
    setLine1("");
    setLine2("");
    setLandmark("");
    setPinStatus(null);
    setLocationHint(null);
  }

  async function handleUseCurrentLocation() {
    if (!navigator.geolocation) {
      setLocationHint("Location access is not supported by this browser.");
      return;
    }

    setLocating(true);
    setLocationHint(null);
    setSelectedAddressId("new");

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords;
          const res = await fetch(
            `/api/location/reverse?lat=${latitude}&lon=${longitude}`
          );
          const data = (await res.json()) as {
            line1?: string;
            city?: string;
            state?: string;
            postalCode?: string;
            error?: string;
          };
          if (!res.ok) {
            setLocationHint(
              data.error ?? "Could not fetch address. Please enter manually."
            );
            return;
          }
          if (data.postalCode) setPostalCode(data.postalCode);
          if (data.city) setCity(data.city);
          if (data.state) setState(data.state);
          if (data.line1) setLine1(data.line1);
          setLocationHint(
            "Location filled. Please verify house/flat number before ordering."
          );
        } catch {
          setLocationHint("Location lookup failed. Please enter manually.");
        } finally {
          setLocating(false);
        }
      },
      (geoErr) => {
        setLocating(false);
        if (geoErr.code === geoErr.PERMISSION_DENIED) {
          setLocationHint(
            "Location permission denied. Just enter your 6-digit PIN code instead."
          );
        } else {
          setLocationHint(
            "Unable to detect location. Enter your 6-digit PIN code to auto-fill."
          );
        }
      },
      { enableHighAccuracy: false, timeout: 8000 }
    );
  }

  async function handleApplyCoupon() {
    setCouponError(null);
    const code = couponInput.trim().toUpperCase();
    if (!code) return;

    setCouponLoading(true);
    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const data = (await res.json()) as AppliedCoupon & { error?: string };
      if (!res.ok || !data.code) {
        setCouponError(data.error ?? "Invalid coupon code.");
        return;
      }
      setAppliedCoupon({
        code: data.code,
        discountPaise: data.discountPaise,
        description: data.description ?? null,
      });
    } catch {
      setCouponError("Unable to validate coupon right now.");
    } finally {
      setCouponLoading(false);
    }
  }

  const finalTotalPaise = Math.max(
    0,
    cart.subtotalPaise - (appliedCoupon?.discountPaise ?? 0)
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          shippingAddress: {
            recipientName,
            phone,
            line1,
            line2: line2 || undefined,
            landmark: landmark || undefined,
            city,
            state,
            postalCode,
            country: "India",
          },
          couponCode: appliedCoupon?.code || undefined,
          notes: notes || undefined,
          saveAddress: Boolean(
            userEmail && selectedAddressId === "new" && saveAddress
          ),
        }),
      });

      const data = (await res.json()) as {
        orderId?: string;
        error?: string;
      };

      if (!res.ok || !data.orderId) {
        setError(data.error ?? "Unable to place order.");
        return;
      }

      await refreshCart();
      router.push(`/orders/${data.orderId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Checkout failed.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="relative min-h-[75vh] overflow-hidden bg-surface/55 py-6 sm:py-12">
      <div
        className="pointer-events-none absolute -top-24 left-1/4 h-80 w-80 rounded-full bg-crimson/[0.08] blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute top-40 right-1/4 h-80 w-80 rounded-full bg-saffron/[0.1] blur-3xl"
        aria-hidden="true"
      />

      <Container className="relative space-y-6 sm:space-y-8">
        <SectionHeader
          eyebrow="Checkout"
          title="Fast Delivery Details"
          description="Enter your PIN code to auto-fill city & state, or continue as a guest in seconds."
        />

        <div className="grid gap-6 lg:grid-cols-12 lg:gap-8">
          <form
            onSubmit={handleSubmit}
            className="space-y-5 lg:col-span-8"
          >
            {/* Optional Guest / Google Sign-In Shortcut */}
            {!userEmail ? (
              <div className="rounded-2xl border border-white/80 bg-white/70 p-4 shadow-[0_8px_26px_-16px_rgba(23,25,30,0.12)] ring-1 ring-border/70 backdrop-blur-md sm:p-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      Faster checkout with your account
                    </p>
                    <p className="text-xs text-secondary">
                      Optional — continue below as a guest or save addresses for next time.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
                    <GoogleSignInButton
                      nextPath="/checkout"
                      label="Continue with Google"
                      className="h-9 w-auto px-4 text-xs sm:h-10 sm:text-xs"
                      onError={(msg) => setError(msg)}
                    />
                    <Link
                      href="/login?next=/checkout"
                      className="text-xs font-semibold text-crimson hover:underline px-2"
                    >
                      Email Login
                    </Link>
                  </div>
                </div>
              </div>
            ) : null}

            {/* Saved Addresses Picker */}
            {savedAddresses.length > 0 ? (
              <div className="rounded-2xl border border-white/80 bg-white/70 p-4 ring-1 ring-border/70 backdrop-blur-md sm:p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-secondary">
                    Saved Addresses
                  </p>
                  <button
                    type="button"
                    onClick={switchToNewAddress}
                    className="text-xs font-semibold text-crimson hover:underline cursor-pointer"
                  >
                    + Use new address
                  </button>
                </div>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {savedAddresses.map((addr) => {
                    const active = selectedAddressId === addr.id;
                    return (
                      <button
                        key={addr.id}
                        type="button"
                        onClick={() => selectSavedAddress(addr)}
                        className={`rounded-xl border p-3 text-left text-xs transition-all cursor-pointer ${
                          active
                            ? "border-crimson bg-crimson-soft/35 ring-1 ring-crimson/30"
                            : "border-border bg-white/80 hover:border-crimson/30"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-foreground">
                            {addr.recipient_name}
                          </span>
                          {active ? (
                            <CheckCircle2 className="h-3.5 w-3.5 text-crimson" />
                          ) : null}
                        </div>
                        <p className="mt-1 line-clamp-1 text-secondary">
                          {addr.line1}
                        </p>
                        <p className="text-muted">
                          {addr.city}, {addr.state} — {addr.postal_code}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}

            {/* Shipping Address Card */}
            <div className="overflow-hidden rounded-2xl border border-white/80 bg-white/75 shadow-[0_14px_36px_-20px_rgba(23,25,30,0.14),inset_0_1px_0_rgba(255,255,255,0.95)] ring-1 ring-border/70 backdrop-blur-md">
              <div className="h-1 w-full bg-gradient-to-r from-crimson via-saffron to-crimson" />
              <div className="space-y-5 p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4.5 w-4.5 text-crimson" />
                    <h2 className="font-display text-2xl font-medium text-foreground">
                      Delivery Address
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={handleUseCurrentLocation}
                    disabled={locating}
                    className="inline-flex h-8 items-center gap-1.5 rounded-full border border-saffron/40 bg-saffron-soft/60 px-3 text-xs font-semibold text-saffron-hover transition-colors hover:bg-saffron-soft disabled:opacity-60 cursor-pointer"
                  >
                    {locating ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <LocateFixed className="h-3.5 w-3.5" />
                    )}
                    {locating ? "Detecting..." : "Use current location"}
                  </button>
                </div>

                {locationHint ? (
                  <p className="rounded-xl bg-surface px-3.5 py-2 text-xs text-secondary">
                    {locationHint}
                  </p>
                ) : null}

                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    id="recipientName"
                    label="Full Name"
                    required
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                    placeholder="Your name"
                  />
                  <Input
                    id="phone"
                    label="Phone Number"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="10-digit mobile number"
                  />

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="postalCode"
                      className="text-xs font-medium uppercase tracking-wider text-secondary"
                    >
                      PIN Code
                    </label>
                    <div className="relative">
                      <input
                        id="postalCode"
                        required
                        inputMode="numeric"
                        maxLength={6}
                        value={postalCode}
                        onChange={(e) => {
                          const cleaned = e.target.value.replace(/\D/g, "").slice(0, 6);
                          setSelectedAddressId("new");
                          setPostalCode(cleaned);
                          if (cleaned.length === 6) {
                            void lookupPinCode(cleaned);
                          } else {
                            setPinStatus(null);
                          }
                        }}
                        placeholder="e.g. 411001"
                        className="h-10 w-full rounded-lg border border-border bg-card px-3.5 pr-9 text-sm tabular-nums text-foreground placeholder:text-muted transition-colors focus:border-saffron focus:outline-none"
                      />
                      {pinLoading ? (
                        <Loader2 className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 animate-spin text-saffron" />
                      ) : pinStatus?.type === "ok" ? (
                        <CheckCircle2 className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-success" />
                      ) : null}
                    </div>
                    {pinStatus ? (
                      <p
                        className={`text-[11px] ${
                          pinStatus.type === "ok"
                            ? "text-success font-medium"
                            : "text-warning"
                        }`}
                      >
                        {pinStatus.type === "ok"
                          ? `Detected: ${pinStatus.text}`
                          : pinStatus.text}
                      </p>
                    ) : (
                      <p className="text-[11px] text-muted">
                        City &amp; state auto-fill from 6-digit PIN.
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <Input
                      id="city"
                      label="City"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Auto-filled"
                    />
                    <Input
                      id="state"
                      label="State"
                      required
                      value={state}
                      onChange={(e) => setState(e.target.value)}
                      placeholder="Auto-filled"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <Input
                      id="line1"
                      label="House / Flat / Street Address"
                      required
                      value={line1}
                      onChange={(e) => setLine1(e.target.value)}
                      placeholder="Flat no., building, street, area"
                    />
                  </div>
                </div>

                {/* Collapsible Optional Fields */}
                <div className="border-t border-border/60 pt-3">
                  <button
                    type="button"
                    onClick={() => setShowExtras((s) => !s)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-secondary hover:text-crimson cursor-pointer"
                  >
                    <ChevronDown
                      className={`h-3.5 w-3.5 transition-transform ${
                        showExtras ? "rotate-180" : ""
                      }`}
                    />
                    Add landmark, apartment line, or puja date notes (optional)
                  </button>

                  {showExtras ? (
                    <div className="mt-4 grid gap-4 sm:grid-cols-2">
                      <Input
                        id="line2"
                        label="Apartment / Area (Optional)"
                        value={line2}
                        onChange={(e) => setLine2(e.target.value)}
                      />
                      <Input
                        id="landmark"
                        label="Landmark (Optional)"
                        value={landmark}
                        onChange={(e) => setLandmark(e.target.value)}
                      />
                      <div className="sm:col-span-2">
                        <Input
                          id="notes"
                          label="Puja Date / Delivery Notes (Optional)"
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                        />
                      </div>
                    </div>
                  ) : null}
                </div>

                {userEmail && selectedAddressId === "new" ? (
                  <label className="inline-flex items-center gap-2 text-xs text-secondary cursor-pointer">
                    <input
                      type="checkbox"
                      checked={saveAddress}
                      onChange={(e) => setSaveAddress(e.target.checked)}
                    />
                    Save this address to my account for faster checkout next time
                  </label>
                ) : null}
              </div>
            </div>

            {error ? (
              <p className="rounded-xl bg-danger-soft px-4 py-3 text-sm text-danger">
                {error}
              </p>
            ) : null}

            <Button
              type="submit"
              size="lg"
              className="w-full sm:w-auto"
              disabled={isSubmitting || cart.items.length === 0}
            >
              {isSubmitting
                ? "Reserving Stock & Creating Order..."
                : `Place Order · ${formatInrFromPaise(finalTotalPaise)}`}
            </Button>
          </form>

          {/* Sticky Frosted Order Summary + Live Coupon Preview */}
          <div className="lg:col-span-4">
            <div className="sticky top-20 overflow-hidden rounded-2xl border border-white/80 bg-white/75 shadow-[0_14px_36px_-20px_rgba(23,25,30,0.16),inset_0_1px_0_rgba(255,255,255,0.95)] ring-1 ring-border/70 backdrop-blur-md">
              <div className="h-1 w-full bg-gradient-to-r from-crimson to-saffron" />
              <div className="space-y-4 p-5 sm:p-6">
                <h2 className="font-display text-2xl font-medium text-foreground">
                  Order Summary
                </h2>

                <div className="space-y-2.5">
                  {cart.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-2 text-xs"
                    >
                      <span className="truncate text-secondary">
                        {item.title} × {item.quantity}
                      </span>
                      <span className="shrink-0 font-semibold tabular-nums text-foreground">
                        {formatInrFromPaise(item.lineTotalPaise)}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Live Coupon Box */}
                <div className="border-t border-border/70 pt-3.5 space-y-2">
                  {appliedCoupon ? (
                    <div className="flex items-center justify-between rounded-xl bg-success-soft px-3 py-2 text-xs">
                      <div className="flex items-center gap-1.5 font-semibold text-success">
                        <Tag className="h-3.5 w-3.5" />
                        <span>{appliedCoupon.code} applied</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setAppliedCoupon(null);
                          setCouponInput("");
                        }}
                        className="text-success hover:opacity-70 cursor-pointer"
                        aria-label="Remove coupon"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={couponInput}
                        onChange={(e) =>
                          setCouponInput(e.target.value.toUpperCase())
                        }
                        placeholder="Coupon code"
                        className="h-9 min-w-0 flex-1 rounded-full border border-border bg-card px-3.5 text-xs uppercase tracking-wider text-foreground placeholder:normal-case placeholder:tracking-normal placeholder:text-muted focus:border-crimson focus:outline-none"
                      />
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={couponLoading || !couponInput.trim()}
                        onClick={handleApplyCoupon}
                      >
                        {couponLoading ? "..." : "Apply"}
                      </Button>
                    </div>
                  )}
                  {couponError ? (
                    <p className="text-[11px] text-danger">{couponError}</p>
                  ) : null}
                </div>

                <div className="space-y-1.5 border-t border-border/70 pt-3 text-sm">
                  <div className="flex items-center justify-between text-secondary">
                    <span>Subtotal</span>
                    <span className="tabular-nums">
                      {formatInrFromPaise(cart.subtotalPaise)}
                    </span>
                  </div>
                  {appliedCoupon ? (
                    <div className="flex items-center justify-between text-success">
                      <span>Discount</span>
                      <span className="tabular-nums">
                        −{formatInrFromPaise(appliedCoupon.discountPaise)}
                      </span>
                    </div>
                  ) : null}
                  <div className="flex items-center justify-between pt-2 border-t border-border/60">
                    <span className="font-semibold text-foreground">Total</span>
                    <span className="text-lg font-semibold tabular-nums text-foreground">
                      {formatInrFromPaise(finalTotalPaise)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <Badge tone="neutral" className="w-full justify-center py-1 text-[10px]">
                    Stock reserved atomically · Razorpay Phase 2
                  </Badge>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </div>
  );
}
