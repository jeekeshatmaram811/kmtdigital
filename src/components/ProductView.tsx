"use client";

import { useState } from "react";
import { StoreProduct, CartProduct } from "@/lib/types";
import { formatPrice, discountPercent } from "@/lib/format";
import { priceRange, splitColorCode, variantLabel, type VariantOptions } from "@/lib/variants";
import AddToCartButton from "@/components/AddToCartButton";
import StarRating from "@/components/StarRating";
import ProductGallery, { PLACEHOLDER_IMAGE } from "@/components/ProductGallery";

const isColorOption = (name: string) => /colou?r|shade/i.test(name);

// Lets admins write "Navy #1e3a8a" to set an exact swatch; otherwise the
// value itself ("Red", "black") is tried as a CSS color name.
function swatch(value: string): { label: string; color: string } {
  const { text, code } = splitColorCode(value);
  return { label: text, color: code ?? text.toLowerCase().replace(/\s+/g, "") };
}

function matches(variantOptions: VariantOptions, selection: VariantOptions) {
  return Object.entries(selection).every(([name, value]) => variantOptions[name] === value);
}

export default function ProductView({ product }: { product: StoreProduct }) {
  const options = product.options ?? [];
  const variants = product.variants ?? [];
  const hasVariants = options.length > 0 && variants.length > 0;
  const optionNames = options.map((o) => o.name);

  // Options with a single value need no decision, so they start selected.
  const [selection, setSelection] = useState<VariantOptions>(() =>
    Object.fromEntries(
      options.filter((o) => o.values.length === 1).map((o) => [o.name, o.values[0]])
    )
  );
  const [imageIndex, setImageIndex] = useState(0);

  const allChosen = options.every((o) => selection[o.name] !== undefined);
  const selectedVariant =
    hasVariants && allChosen
      ? (variants.find((v) => matches(v.options, selection)) ?? null)
      : null;

  function isAvailable(name: string, value: string) {
    const wanted = { ...selection, [name]: value };
    return variants.some((v) => matches(v.options, wanted) && v.stock > 0);
  }

  function choose(name: string, value: string) {
    const next = { ...selection, [name]: value };
    setSelection(next);
    // Show the photo of the closest matching variant, e.g. the red one as soon
    // as Red is picked, even before a size is chosen.
    const withImage = variants.find((v) => v.imageUrl && matches(v.options, next));
    const index = withImage
      ? product.images.findIndex((img) => img.url === withImage.imageUrl)
      : -1;
    if (index >= 0) setImageIndex(index);
  }

  const range = priceRange(product.price, hasVariants ? variants : []);
  const shownPrice = selectedVariant ? (selectedVariant.price ?? product.price) : range.min;
  const showRange = !selectedVariant && range.min !== range.max;
  const discount = discountPercent(shownPrice, product.originalPrice ?? undefined);

  const stock = hasVariants ? (selectedVariant?.stock ?? 0) : product.stock;
  const firstMissing = options.find((o) => selection[o.name] === undefined);

  let cartItem: CartProduct | null = null;
  if (!hasVariants) {
    cartItem = {
      id: product.id,
      slug: product.slug,
      name: product.name,
      price: product.price,
      image: product.images[0]?.url ?? PLACEHOLDER_IMAGE,
    };
  } else if (selectedVariant) {
    cartItem = {
      id: product.id,
      slug: product.slug,
      name: product.name,
      price: selectedVariant.price ?? product.price,
      image: selectedVariant.imageUrl ?? product.images[0]?.url ?? PLACEHOLDER_IMAGE,
      variantId: selectedVariant.id,
      variantLabel: variantLabel(selectedVariant.options, optionNames),
    };
  }

  const allSoldOut = hasVariants ? variants.every((v) => v.stock === 0) : product.stock === 0;

  return (
    <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-4 py-6 sm:px-6 sm:py-10 md:grid-cols-2 md:gap-10 lg:gap-14">
      <ProductGallery
        images={product.images}
        name={product.name}
        discount={discount}
        selected={imageIndex}
        onSelect={setImageIndex}
      />

      <div className="flex min-w-0 flex-col gap-4">
        <span className="text-xs uppercase tracking-wide text-muted">
          {product.category.name}
        </span>
        <h1 className="text-2xl font-bold leading-tight text-foreground sm:text-3xl">
          {product.name}
        </h1>
        <StarRating rating={product.rating} reviews={product.reviewCount} size="md" />

        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <p className="text-2xl font-bold text-foreground">
            {showRange
              ? `${formatPrice(range.min)} – ${formatPrice(range.max)}`
              : formatPrice(shownPrice)}
          </p>
          {product.originalPrice && product.originalPrice > shownPrice && (
            <p className="text-lg text-muted line-through">
              {formatPrice(product.originalPrice)}
            </p>
          )}
          {discount > 0 && (
            <span className="text-sm font-semibold text-success">
              {showRange ? "Up to" : "Save"} {discount}%
            </span>
          )}
        </div>

        <p className="whitespace-pre-line text-muted">{product.description}</p>

        {hasVariants && (
          <div className="flex flex-col gap-5 border-t border-border pt-5">
            {options.map((option) => {
              const color = isColorOption(option.name);
              return (
                <fieldset key={option.name} className="flex flex-col gap-2.5">
                  <legend className="mb-2.5 text-sm font-medium text-foreground">
                    {option.name}
                    {selection[option.name] && (
                      <span className="font-normal text-muted">
                        : {color ? swatch(selection[option.name]).label : selection[option.name]}
                      </span>
                    )}
                  </legend>
                  <div className="flex flex-wrap gap-2">
                    {option.values.map((value) => {
                      const active = selection[option.name] === value;
                      const available = isAvailable(option.name, value);
                      const sw = color ? swatch(value) : null;
                      return (
                        <button
                          key={value}
                          type="button"
                          onClick={() => choose(option.name, value)}
                          aria-pressed={active}
                          title={available ? undefined : "Out of stock"}
                          className={`flex min-h-10 items-center gap-2 rounded-lg border px-3.5 py-2 text-sm font-medium transition ${
                            active
                              ? "border-accent bg-accent/10 text-accent ring-1 ring-accent"
                              : "border-border bg-surface text-foreground hover:border-muted"
                          } ${available ? "" : "text-muted line-through opacity-60"}`}
                        >
                          {sw && (
                            <span
                              aria-hidden
                              className="h-4 w-4 shrink-0 rounded-full border border-black/15"
                              style={{ backgroundColor: sw.color }}
                            />
                          )}
                          {sw ? sw.label : value}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>
              );
            })}
          </div>
        )}

        {selectedVariant && selectedVariant.stock > 0 && selectedVariant.stock <= 5 && (
          <p className="text-sm font-medium text-danger">
            Only {selectedVariant.stock} left in this option
          </p>
        )}
        {selectedVariant && selectedVariant.stock === 0 && (
          <p className="text-sm font-medium text-danger">
            This combination is out of stock — try another option.
          </p>
        )}

        {product.features.length > 0 && (
          <ul className="flex flex-col gap-2 text-sm text-foreground">
            {product.features.map((feature) => (
              <li key={feature} className="flex items-start gap-2">
                <span className="text-accent">✓</span>
                {feature}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-2">
          {allSoldOut ? (
            <div className="rounded-lg border border-border px-6 py-3 text-center font-medium text-muted">
              Out of Stock
            </div>
          ) : (
            <AddToCartButton
              key={selectedVariant?.id ?? "base"}
              item={cartItem}
              maxQuantity={stock}
              blockedLabel={firstMissing ? `Select ${firstMissing.name}` : undefined}
            />
          )}
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 border-t border-border pt-4 text-sm text-muted min-[400px]:grid-cols-2">
          <div className="flex items-center gap-2">
            <span aria-hidden>🚚</span>
            Free shipping over ₹999
          </div>
          <div className="flex items-center gap-2">
            <span aria-hidden>🛡️</span>
            1-year warranty
          </div>
          <div className="flex items-center gap-2">
            <span aria-hidden>↩️</span>
            7-day easy returns
          </div>
          <div className="flex items-center gap-2">
            <span aria-hidden>🔒</span>
            Secure payments
          </div>
        </div>
      </div>
    </div>
  );
}
