"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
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

  const addToCart = useCallback(async (params: AddToCartParams) => {
    setIsMutating(true);
    try {
      const res = await fetch("/api/cart/items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(params),
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(body.error ?? "Failed to add item to cart");
      }
      const data = (await res.json()) as HydratedCart;
      setCart(data);
    } finally {
      setIsMutating(false);
    }
  }, []);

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
