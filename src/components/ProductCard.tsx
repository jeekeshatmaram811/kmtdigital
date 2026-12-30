"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { StoreProduct } from "@/lib/types";
import { formatPrice, discountPercent } from "@/lib/format";
import { useCart } from "@/context/CartContext";
import StarRating from "@/components/StarRating";
import { PLACEHOLDER_IMAGE } from "@/components/ProductGallery";
import { priceRange } from "@/lib/variants";

export default function ProductCard({ product }: { product: StoreProduct }) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);

  const variants = product.variants ?? [];
  const hasOptions = (product.options?.length ?? 0) > 0 && variants.length > 0;
  const range = priceRange(product.price, hasOptions ? variants : []);
  const price = range.min;
  const discount = discountPercent(price, product.originalPrice ?? undefined);
  const image = product.images[0]?.url ?? PLACEHOLDER_IMAGE;
  const outOfStock = hasOptions ? variants.every((v) => v.stock === 0) : product.stock === 0;
  const savings =
    product.originalPrice && product.originalPrice > price ? product.originalPrice - price : 0;
  const href = `/products/${product.slug}`;
  const optionNames = (product.options ?? []).map((o) => o.name);

  function handleAdd() {
    addItem({
      id: product.id,
      slug: product.slug,
      name: product.name,
      price: product.price,
      image,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1600);
  }

  return (
    <div className="group flex flex-col overflow-hidden rounded-xl border border-border bg-surface transition duration-300 hover:-translate-y-0.5 hover:border-accent/40 hover:shadow-xl hover:shadow-black/5">
      <Link
        href={href}
        className="relative block aspect-square overflow-hidden bg-surface-2"
      >
        {discount > 0 && (
          <span className="absolute left-3 top-3 z-10 rounded-full bg-accent px-2.5 py-1 text-[11px] font-bold tracking-wide text-accent-foreground">
            {discount}% OFF
          </span>
        )}
        {outOfStock && (
          <span className="absolute right-3 top-3 z-10 rounded-full bg-foreground/80 px-2.5 py-1 text-[11px] font-semibold text-surface">
            Sold out
          </span>
        )}
        <Image
          src={image}
          alt={product.name}
          fill
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
          className="object-cover transition duration-500 group-hover:scale-[1.04]"
          unoptimized
        />
      </Link>

      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <span className="text-[11px] font-medium uppercase tracking-wider text-muted">
          {product.category.name}
        </span>
        <Link
          href={href}
          className="mt-1 line-clamp-2 text-sm font-semibold leading-snug text-foreground transition hover:text-accent sm:text-base"
        >
          {product.name}
        </Link>
        <div className="mt-1.5">
          <StarRating rating={product.rating} reviews={product.reviewCount} />
        </div>

        <div className="mt-auto pt-3">
          <div className="flex flex-wrap items-baseline gap-x-2">
            <span className="text-base font-bold text-foreground sm:text-lg">
              {range.min !== range.max && (
                <span className="mr-1 text-xs font-medium text-muted">From</span>
              )}
              {formatPrice(price)}
            </span>
            {product.originalPrice && product.originalPrice > price && (
              <span className="text-sm text-muted line-through">
                {formatPrice(product.originalPrice)}
              </span>
            )}
          </div>
          {savings > 0 && (
            <p className="mt-0.5 text-xs font-medium text-success">
              You save {formatPrice(savings)}
            </p>
          )}

          {hasOptions && !outOfStock ? (
            <Link
              href={href}
              title={`Choose ${optionNames.join(" & ")}`}
              className="mt-3 block w-full rounded-lg border border-accent px-3 py-2.5 text-center text-sm font-semibold text-accent transition hover:bg-accent hover:text-accent-foreground"
            >
              Choose options
            </Link>
          ) : (
            <button
              onClick={handleAdd}
              disabled={outOfStock}
              className="mt-3 w-full rounded-lg bg-accent px-3 py-2.5 text-sm font-semibold text-accent-foreground transition hover:bg-accent-hover disabled:cursor-not-allowed disabled:bg-surface-2 disabled:text-muted"
            >
              {outOfStock ? "Sold out" : added ? "Added ✓" : "Add to Cart"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
