"use client";

import Link from "next/link";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import type { HydratedCart } from "@/lib/cart-session";

interface AddToCartParams {
  itemType: "package" | "product";
  packageId?: string;
  productId?: string;
  quantity?: number;
  extras?: Array<{ productId: string; quantity: number }>;
}

interface CartContextValue {
  cart: HydratedCart;
  isLoading: boolean;
  isMutating: boolean;
  refreshCart: () => Promise<void>;
  addToCart: (params: AddToCartParams) => Promise<void>;
  updateQuantity: (cartItemId: string, quantity: number) => Promise<void>;
  removeItem: (cartItemId: string) => Promise<void>;
}

const emptyCart: HydratedCart = {
  cartId: null,
  items: [],
  itemCount: 0,
  subtotalPaise: 0,
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<HydratedCart>(emptyCart);
  const [isLoading, setIsLoading] = useState(true);
  const [isMutating, setIsMutating] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const refreshCart = useCallback(async () => {
    try {
      const res = await fetch("/api/cart", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as HydratedCart;
        setCart(data);
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshCart();
  }, [refreshCart]);

  const addToCart = useCallback(
    async (params: AddToCartParams) => {
      setIsMutating(true);
      try {
        const res = await fetch("/api/cart/items", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(params),
        });
        if (!res.ok) {
          const body = (await res.json().catch(() => ({}))) as {
            error?: string;
          };
          throw new Error(body.error ?? "Failed to add item to cart");
        }
        const data = (await res.json()) as HydratedCart;
        setCart(data);
        showToast(
          params.itemType === "package"
            ? params.extras && params.extras.length > 0
              ? `Package + ${params.extras.length} extra item(s) added`
              : "Puja package added to cart"
            : "Added to cart"
        );
      } finally {
        setIsMutating(false);
      }
    },
    [showToast]
  );

  const updateQuantity = useCallback(
    async (cartItemId: string, quantity: number) => {
      setIsMutating(true);
      try {
        const res = await fetch(`/api/cart/items/${cartItemId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ quantity }),
        });
        if (res.ok) {
          const data = (await res.json()) as HydratedCart;
          setCart(data);
        }
      } finally {
        setIsMutating(false);
      }
    },
    []
  );

  const removeItem = useCallback(async (cartItemId: string) => {
    setIsMutating(true);
    try {
      const res = await fetch(`/api/cart/items/${cartItemId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        const data = (await res.json()) as HydratedCart;
        setCart(data);
      }
    } finally {
      setIsMutating(false);
    }
  }, []);

  return (
    <CartContext.Provider
      value={{
        cart,
        isLoading,
        isMutating,
        refreshCart,
        addToCart,
        updateQuantity,
        removeItem,
      }}
    >
      {children}

      {toastMessage ? (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-4 bottom-4 left-4 z-50 flex items-center justify-between gap-3 rounded-full border border-white/80 bg-white/90 px-4 py-2.5 text-xs font-medium text-foreground shadow-[0_14px_36px_-12px_rgba(23,25,30,0.28)] ring-1 ring-crimson/20 backdrop-blur-md sm:left-auto sm:min-w-72"
        >
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-success" />
            <span>{toastMessage}</span>
          </span>
          <Link
            href="/cart"
            onClick={() => setToastMessage(null)}
            className="inline-flex shrink-0 items-center gap-1 font-semibold text-crimson hover:underline"
          >
            View Cart
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      ) : null}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return ctx;
}
