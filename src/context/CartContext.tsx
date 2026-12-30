"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { CartProduct } from "@/lib/types";

export type CartItem = {
  product: CartProduct;
  quantity: number;
};

/** One cart line per product + chosen options (e.g. the same shirt in M and L). */
export function cartLineId(product: Pick<CartProduct, "id" | "variantId">): string {
  return product.variantId ? `${product.id}:${product.variantId}` : product.id;
}

type CartContextType = {
  items: CartItem[];
  addItem: (product: CartProduct, quantity?: number) => void;
  removeItem: (lineId: string) => void;
  updateQuantity: (lineId: string, quantity: number) => void;
  clearCart: () => void;
  totalItems: number;
  totalPrice: number;
};

const CartContext = createContext<CartContextType | undefined>(undefined);

const STORAGE_KEY = "kmtdigital-cart";

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) setItems(JSON.parse(stored));
    } catch {
      // ignore corrupted storage
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items, hydrated]);

  function addItem(product: CartProduct, quantity = 1) {
    const lineId = cartLineId(product);
    setItems((prev) => {
      const existing = prev.find((item) => cartLineId(item.product) === lineId);
      if (existing) {
        return prev.map((item) =>
          cartLineId(item.product) === lineId
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { product, quantity }];
    });
  }

  function removeItem(lineId: string) {
    setItems((prev) => prev.filter((item) => cartLineId(item.product) !== lineId));
  }

  function updateQuantity(lineId: string, quantity: number) {
    if (quantity <= 0) {
      removeItem(lineId);
      return;
    }
    setItems((prev) =>
      prev.map((item) =>
        cartLineId(item.product) === lineId ? { ...item, quantity } : item
      )
    );
  }

  function clearCart() {
    setItems([]);
  }

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        totalItems,
        totalPrice,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used within a CartProvider");
  return context;
}
