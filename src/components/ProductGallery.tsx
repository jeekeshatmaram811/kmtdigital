"use client";

import Image from "next/image";

export const PLACEHOLDER_IMAGE = "https://placehold.co/600x600?text=No+Image";

export default function ProductGallery({
  images,
  name,
  discount,
  selected,
  onSelect,
}: {
  images: { url: string; altText: string | null }[];
  name: string;
  discount: number;
  selected: number;
  onSelect: (index: number) => void;
}) {
  const gallery = images.length > 0 ? images : [{ url: PLACEHOLDER_IMAGE, altText: null }];
  const current = gallery[Math.min(selected, gallery.length - 1)];

  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-surface-2">
        {discount > 0 && (
          <span className="absolute left-3 top-3 z-10 rounded-full bg-accent px-2.5 py-1 text-xs font-bold text-accent-foreground">
            {discount}% OFF
          </span>
        )}
        <Image
          src={current.url}
          alt={current.altText ?? name}
          fill
          priority
          sizes="(min-width: 768px) 50vw, 100vw"
          className="object-cover"
          unoptimized
        />
      </div>
      {gallery.length > 1 && (
        <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
          {gallery.map((image, index) => (
            <button
              key={`${image.url}-${index}`}
              type="button"
              onClick={() => onSelect(index)}
              aria-label={`Show image ${index + 1}`}
              aria-current={index === selected}
              className={`relative h-16 w-16 shrink-0 overflow-hidden rounded-md border-2 transition sm:h-20 sm:w-20 ${
                index === selected ? "border-accent" : "border-border hover:border-muted"
              }`}
            >
              <Image
                src={image.url}
                alt={image.altText ?? name}
                fill
                sizes="80px"
                className="object-cover"
                unoptimized
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
