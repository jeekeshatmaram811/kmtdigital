"use client";

import Image from "next/image";
import Link from "next/link";
import { useCart, cartLineId } from "@/context/CartContext";
import { formatPrice } from "@/lib/format";

export default function CartPage() {
  const { items, removeItem, updateQuantity, totalPrice, totalItems, clearCart } =
    useCart();

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16 text-center sm:px-6">
        <h1 className="text-2xl font-bold text-foreground">Your cart is empty</h1>
        <Link
          href="/"
          className="mt-4 inline-block rounded-lg bg-accent px-6 py-3 font-semibold text-accent-foreground transition hover:bg-accent-hover"
        >
          Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <h1 className="mb-6 text-2xl font-bold tracking-tight text-foreground sm:mb-8 sm:text-3xl">
        Your Cart
      </h1>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_320px]">
        <ul className="flex flex-col divide-y divide-border rounded-xl border border-border bg-surface">
          {items.map(({ product, quantity }) => {
            const lineId = cartLineId(product);
            return (
              <li key={lineId} className="flex gap-3 p-3 sm:gap-4 sm:p-4">
                <Link
                  href={`/products/${product.slug}`}
                  className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-surface-2 sm:h-24 sm:w-24"
                >
                  <Image
                    src={product.image}
                    alt={product.name}
                    fill
                    sizes="96px"
                    className="object-cover"
                    unoptimized
                  />
                </Link>

                <div className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/products/${product.slug}`}
                      className="line-clamp-2 font-medium text-foreground hover:text-accent"
                    >
                      {product.name}
                    </Link>
                    {product.variantLabel && (
                      <p className="mt-0.5 text-xs text-muted">{product.variantLabel}</p>
                    )}
                    <p className="mt-0.5 text-sm text-muted">{formatPrice(product.price)}</p>
                  </div>

                  <div className="flex items-center justify-between gap-3 sm:justify-end sm:gap-5">
                    <div className="flex items-center rounded-lg border border-border">
                      <button
                        aria-label="Decrease quantity"
                        onClick={() => updateQuantity(lineId, quantity - 1)}
                        className="h-9 w-9 text-foreground transition hover:text-accent"
                      >
                        −
                      </button>
                      <span className="w-7 text-center text-sm text-foreground">{quantity}</span>
                      <button
                        aria-label="Increase quantity"
                        onClick={() => updateQuantity(lineId, quantity + 1)}
                        className="h-9 w-9 text-foreground transition hover:text-accent"
                      >
                        +
                      </button>
                    </div>
                    <p className="font-semibold text-foreground sm:w-24 sm:text-right">
                      {formatPrice(product.price * quantity)}
                    </p>
                    <button
                      onClick={() => removeItem(lineId)}
                      className="text-sm text-muted hover:text-danger"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        <aside className="h-fit rounded-xl border border-border bg-surface p-5 lg:sticky lg:top-24">
          <h2 className="text-lg font-semibold text-foreground">Order summary</h2>
          <div className="mt-4 flex items-center justify-between text-sm text-muted">
            <span>
              {totalItems} {totalItems === 1 ? "item" : "items"}
            </span>
            <span>{formatPrice(totalPrice)}</span>
          </div>
          <p className="mt-1 text-xs text-muted">Shipping is calculated at checkout.</p>
          <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
            <span className="font-semibold text-foreground">Total</span>
            <span className="text-xl font-bold text-foreground">{formatPrice(totalPrice)}</span>
          </div>
          <Link
            href="/checkout"
            className="mt-5 block rounded-lg bg-accent px-6 py-3 text-center font-semibold text-accent-foreground transition hover:bg-accent-hover"
          >
            Checkout
          </Link>
          <div className="mt-3 flex items-center justify-between text-sm">
            <Link href="/" className="text-accent hover:underline">
              ← Continue shopping
            </Link>
            <button onClick={clearCart} className="text-muted hover:text-danger">
              Clear cart
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
