"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CartProduct } from "@/lib/types";
import { useCart } from "@/context/CartContext";

/**
 * Quantity picker plus Add to Cart / Buy Now. `item` is null until the shopper
 * has chosen every option; `blockedLabel` then says what is still needed.
 */
export default function AddToCartButton({
  item,
  maxQuantity,
  blockedLabel,
}: {
  item: CartProduct | null;
  maxQuantity: number;
  blockedLabel?: string;
}) {
  const { addItem } = useCart();
  const router = useRouter();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const qty = Math.max(1, Math.min(quantity, maxQuantity || 1));
  const ready = item !== null && maxQuantity > 0;

  function handleAdd() {
    if (!item) return;
    addItem(item, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  }

  if (item !== null && maxQuantity === 0) {
    return (
      <div className="rounded-lg border border-border px-6 py-3 text-center font-medium text-muted">
        Out of Stock
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <span className="text-sm text-muted">Quantity</span>
        <div className="flex items-center rounded-lg border border-border">
          <button
            type="button"
            aria-label="Decrease quantity"
            onClick={() => setQuantity(Math.max(1, qty - 1))}
            className="h-10 w-10 text-lg text-foreground transition hover:text-accent"
          >
            −
          </button>
          <span className="w-8 text-center text-foreground">{qty}</span>
          <button
            type="button"
            aria-label="Increase quantity"
            onClick={() => setQuantity(Math.min(maxQuantity || 1, qty + 1))}
            className="h-10 w-10 text-lg text-foreground transition hover:text-accent"
          >
            +
          </button>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={handleAdd}
          disabled={!ready}
          className="rounded-lg bg-accent px-6 py-3 font-semibold text-accent-foreground transition hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50"
        >
          {!ready ? (blockedLabel ?? "Unavailable") : added ? "Added ✓" : "Add to Cart"}
        </button>
        <button
          type="button"
          disabled={!ready}
          onClick={() => {
            if (!item) return;
            addItem(item, qty);
            router.push("/cart");
          }}
          className="rounded-lg border border-border bg-surface px-6 py-3 font-medium text-foreground transition hover:border-accent hover:text-accent disabled:cursor-not-allowed disabled:opacity-50"
        >
          Buy Now
        </button>
      </div>
    </div>
  );
}
