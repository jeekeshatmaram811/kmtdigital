"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";

export const PLACEHOLDER_IMAGE = "https://placehold.co/600x600?text=No+Image";

/**
 * A swipeable photo slider. The track is a horizontal scroll-snap strip, so
 * touch swiping and trackpad scrolling come from the browser; arrows, dots,
 * thumbnails and the arrow keys move it too. `selected` is controlled by the
 * parent so picking a variant can jump to its photo.
 */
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
  const count = gallery.length;
  const current = Math.min(selected, count - 1);
  const trackRef = useRef<HTMLDivElement>(null);
  const settleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Slide the track whenever the chosen photo changes from outside the swipe
  // (arrows, dots, thumbnails, a variant pick).
  useEffect(() => {
    const track = trackRef.current;
    if (!track || track.clientWidth === 0) return;
    const showing = Math.round(track.scrollLeft / track.clientWidth);
    if (showing !== current) {
      track.scrollTo({ left: current * track.clientWidth, behavior: "smooth" });
    }
  }, [current]);

  useEffect(
    () => () => {
      if (settleTimer.current) clearTimeout(settleTimer.current);
    },
    []
  );

  // Report the photo a swipe lands on once scrolling settles, so the slider is
  // not pulled back mid-swipe.
  function handleScroll() {
    if (settleTimer.current) clearTimeout(settleTimer.current);
    settleTimer.current = setTimeout(() => {
      const track = trackRef.current;
      if (!track || track.clientWidth === 0) return;
      const index = Math.round(track.scrollLeft / track.clientWidth);
      if (index !== current) onSelect(Math.max(0, Math.min(count - 1, index)));
    }, 120);
  }

  const go = (index: number) => onSelect((index + count) % count);

  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="group relative">
        <div
          ref={trackRef}
          onScroll={handleScroll}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") {
              e.preventDefault();
              go(current + 1);
            } else if (e.key === "ArrowLeft") {
              e.preventDefault();
              go(current - 1);
            }
          }}
          tabIndex={count > 1 ? 0 : -1}
          role="region"
          aria-roledescription="carousel"
          aria-label={`${name} photos`}
          className="flex aspect-square w-full snap-x snap-mandatory overflow-x-auto overflow-y-hidden overscroll-x-contain rounded-xl bg-surface-2 [scrollbar-width:none] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent [&::-webkit-scrollbar]:hidden"
        >
          {gallery.map((image, index) => (
            <div
              key={`${image.url}-${index}`}
              role="group"
              aria-roledescription="slide"
              aria-label={`${index + 1} of ${count}`}
              className="relative h-full w-full shrink-0 snap-center snap-always"
            >
              <Image
                src={image.url}
                alt={image.altText ?? `${name} — photo ${index + 1}`}
                fill
                priority={index === 0}
                draggable={false}
                sizes="(min-width: 768px) 50vw, 100vw"
                className="select-none object-cover"
                unoptimized
              />
            </div>
          ))}
        </div>

        {discount > 0 && (
          <span className="pointer-events-none absolute left-3 top-3 z-10 rounded-full bg-accent px-2.5 py-1 text-xs font-bold text-accent-foreground">
            {discount}% OFF
          </span>
        )}

        {count > 1 && (
          <>
            <span className="pointer-events-none absolute right-3 top-3 z-10 rounded-full bg-foreground/70 px-2.5 py-1 text-xs font-medium text-surface">
              {current + 1} / {count}
            </span>

            <button
              type="button"
              onClick={() => go(current - 1)}
              aria-label="Previous photo"
              className="absolute left-2 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-surface/90 text-foreground shadow-md transition hover:bg-surface md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100"
            >
              <svg aria-hidden viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                <path d="M15 18l-6-6 6-6" />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => go(current + 1)}
              aria-label="Next photo"
              className="absolute right-2 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-surface/90 text-foreground shadow-md transition hover:bg-surface md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100"
            >
              <svg aria-hidden viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 18l6-6-6-6" />
              </svg>
            </button>

            <div className="absolute inset-x-0 bottom-3 z-10 flex justify-center gap-1.5">
              {gallery.map((image, index) => (
                <button
                  key={`dot-${image.url}-${index}`}
                  type="button"
                  onClick={() => onSelect(index)}
                  aria-label={`Go to photo ${index + 1}`}
                  aria-current={index === current}
                  className={`h-2 rounded-full shadow transition-all ${
                    index === current ? "w-5 bg-surface" : "w-2 bg-surface/60 hover:bg-surface/90"
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {count > 1 && (
        <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
          {gallery.map((image, index) => (
            <button
              key={`thumb-${image.url}-${index}`}
              type="button"
              onClick={() => onSelect(index)}
              aria-label={`Show photo ${index + 1}`}
              aria-current={index === current}
              className={`relative h-16 w-16 shrink-0 overflow-hidden rounded-md border-2 transition sm:h-20 sm:w-20 ${
                index === current ? "border-accent" : "border-border opacity-80 hover:border-muted hover:opacity-100"
              }`}
            >
              <Image
                src={image.url}
                alt=""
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
