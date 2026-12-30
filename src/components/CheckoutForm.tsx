"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Script from "next/script";
import Image from "next/image";
import { useCart, cartLineId } from "@/context/CartContext";
import { formatPrice } from "@/lib/format";

const inputClass =
  "w-full min-w-0 rounded-md border border-border bg-surface px-4 py-3 text-foreground placeholder:text-muted focus:border-accent focus:outline-none";

export default function CheckoutForm({
  freeShippingThreshold,
  standardShippingFee,
}: {
  freeShippingThreshold: number | null;
  standardShippingFee: number;
}) {
  const { items, totalPrice, clearCart } = useCart();
  const router = useRouter();
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [scriptReady, setScriptReady] = useState(false);

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16 text-center sm:px-6">
        <h1 className="text-2xl font-bold text-foreground">Nothing to check out</h1>
        <p className="mt-2 text-muted">Your cart is empty.</p>
      </div>
    );
  }

  const shippingFee =
    freeShippingThreshold !== null && totalPrice >= freeShippingThreshold
      ? 0
      : standardShippingFee;
  const grandTotal = totalPrice + shippingFee;

  async function handlePlaceOrder(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (!scriptReady || typeof window.Razorpay === "undefined") {
      setError("Payment gateway is still loading. Please try again in a moment.");
      return;
    }

    const form = new FormData(e.currentTarget);
    const name = String(form.get("name") ?? "");
    const email = String(form.get("email") ?? "");
    const phone = String(form.get("phone") ?? "");
    const address = String(form.get("address") ?? "");
    const city = String(form.get("city") ?? "");
    const state = String(form.get("state") ?? "");
    const pincode = String(form.get("pincode") ?? "");

    setPlacing(true);

    try {
      const orderRes = await fetch("/api/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map(({ product, quantity }) => ({
            productId: product.id,
            variantId: product.variantId ?? null,
            quantity,
          })),
          customer: { name, email, phone },
          shipping: { address, city, state, pincode },
        }),
      });

      if (!orderRes.ok) {
        const data = await orderRes.json().catch(() => ({}));
        throw new Error(data.error ?? "Could not create order");
      }

      const order = await orderRes.json();

      if (!order.key_id) {
        throw new Error("Payment gateway is not configured");
      }

      const razorpay = new window.Razorpay({
        key: order.key_id,
        amount: order.amount,
        currency: order.currency,
        order_id: order.order_id,
        name: "KMT Digital",
        description: "Electronics order payment",
        prefill: { name, email, contact: phone },
        theme: { color: "#b45309" },
        handler: async (response) => {
          try {
            const verifyRes = await fetch("/api/verify-payment", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(response),
            });
            const verifyData = await verifyRes.json();

            if (!verifyRes.ok || !verifyData.success) {
              setError("Payment verification failed. Please contact support.");
              setPlacing(false);
              return;
            }

            clearCart();
            router.push(`/checkout/success?order=${verifyData.orderNumber}`);
          } catch {
            setError("Payment verification failed. Please contact support.");
            setPlacing(false);
          }
        },
        modal: {
          ondismiss: () => {
            setPlacing(false);
          },
        },
      });

      razorpay.on("payment.failed", () => {
        setError("Payment failed. Please try again.");
        setPlacing(false);
      });

      razorpay.open();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setPlacing(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        onLoad={() => setScriptReady(true)}
      />
      <h1 className="mb-6 text-2xl font-bold tracking-tight text-foreground sm:mb-8 sm:text-3xl">
        Checkout
      </h1>
      <form
        onSubmit={handlePlaceOrder}
        className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_380px]"
      >
        <div className="flex flex-col gap-4">
          <h2 className="text-lg font-semibold text-foreground">Contact</h2>
          <input required name="name" autoComplete="name" placeholder="Full name" className={inputClass} />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <input required name="email" type="email" autoComplete="email" placeholder="Email" className={inputClass} />
            <input required name="phone" type="tel" autoComplete="tel" placeholder="Phone number" className={inputClass} />
          </div>
          <h2 className="mt-2 text-lg font-semibold text-foreground">Shipping address</h2>
          <input required name="address" autoComplete="street-address" placeholder="House no., street, area" className={inputClass} />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <input required name="city" autoComplete="address-level2" placeholder="City" className={inputClass} />
            <input required name="state" autoComplete="address-level1" placeholder="State" className={inputClass} />
            <input required name="pincode" inputMode="numeric" autoComplete="postal-code" placeholder="PIN code" className={inputClass} />
          </div>
        </div>

        <aside className="flex h-fit flex-col gap-4 rounded-xl border border-border bg-surface p-5 lg:sticky lg:top-24">
          <h2 className="text-lg font-semibold text-foreground">Your order</h2>
          <ul className="flex flex-col gap-3">
            {items.map(({ product, quantity }) => (
              <li key={cartLineId(product)} className="flex items-center gap-3">
                <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-md bg-surface-2">
                  <Image src={product.image} alt={product.name} fill sizes="56px" className="object-cover" unoptimized />
                  <span className="absolute -right-0 -top-0 flex h-5 min-w-5 items-center justify-center rounded-bl-md bg-foreground/80 px-1 text-[11px] font-semibold text-surface">
                    {quantity}
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-foreground">{product.name}</p>
                  {product.variantLabel && (
                    <p className="truncate text-xs text-muted">{product.variantLabel}</p>
                  )}
                </div>
                <span className="text-sm text-foreground">{formatPrice(product.price * quantity)}</span>
              </li>
            ))}
          </ul>

          <div className="flex flex-col gap-1 border-t border-border pt-4 text-sm">
            <div className="flex items-center justify-between text-muted">
              <span>Subtotal</span>
              <span>{formatPrice(totalPrice)}</span>
            </div>
            <div className="flex items-center justify-between text-muted">
              <span>Shipping</span>
              <span>{shippingFee === 0 ? "Free" : formatPrice(shippingFee)}</span>
            </div>
            <div className="flex items-center justify-between pt-1">
              <span className="text-lg font-semibold text-foreground">Total</span>
              <span className="text-lg font-bold text-foreground">
                {formatPrice(grandTotal)}
              </span>
            </div>
          </div>

          {error && (
            <p className="rounded-md border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={placing}
            className="rounded-lg bg-accent px-6 py-3 font-semibold text-accent-foreground transition hover:bg-accent-hover disabled:opacity-50"
          >
            {placing ? "Processing…" : `Pay ${formatPrice(grandTotal)}`}
          </button>
          <p className="text-center text-xs text-muted">🔒 Secure payment via Razorpay</p>
        </aside>
      </form>
    </div>
  );
}
