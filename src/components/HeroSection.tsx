import Image from "next/image";
import Link from "next/link";

export type HeroTile = { src: string; alt: string; href?: string };

// Faint petal-and-diamond tiles drawn at the hero's edges.
function TilePattern({ id, className }: { id: string; className: string }) {
  return (
    <svg aria-hidden className={className}>
      <defs>
        <pattern id={id} width="64" height="64" patternUnits="userSpaceOnUse">
          <rect x="1" y="1" width="62" height="62" fill="none" stroke="currentColor" strokeWidth="1" />
          <path d="M32 6c8 9 8 17 0 26-8-9-8-17 0-26Z" fill="currentColor" />
          <path d="M32 58c-8-9-8-17 0-26 8 9 8 17 0 26Z" fill="currentColor" />
          <path d="M6 32c9-8 17-8 26 0-9 8-17 8-26 0Z" fill="currentColor" />
          <path d="M58 32c-9 8-17 8-26 0 9-8 17-8 26 0Z" fill="currentColor" />
          <circle cx="32" cy="32" r="3" fill="none" stroke="currentColor" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

// Thin concentric rings, like a mandala outline.
function Rings({ className }: { className: string }) {
  return (
    <svg aria-hidden viewBox="0 0 200 200" className={className} fill="none" stroke="currentColor">
      {[96, 80, 64, 48].map((r) => (
        <circle key={r} cx="100" cy="100" r={r} strokeWidth="1" />
      ))}
      {Array.from({ length: 12 }, (_, i) => (
        <ellipse
          key={i}
          cx="100"
          cy="52"
          rx="10"
          ry="22"
          strokeWidth="1"
          transform={`rotate(${i * 30} 100 100)`}
        />
      ))}
    </svg>
  );
}

function Tile({ tile, className, priority }: { tile: HeroTile; className: string; priority?: boolean }) {
  const image = (
    <Image
      src={tile.src}
      alt={tile.alt}
      fill
      priority={priority}
      sizes="(min-width: 1024px) 160px, 30vw"
      className="object-cover transition duration-500 group-hover:scale-105"
      unoptimized
    />
  );
  const frame = `group relative block overflow-hidden rounded-xl bg-white/20 shadow-xl shadow-black/20 ring-1 ring-white/40 ${className}`;
  return tile.href ? (
    <Link href={tile.href} className={frame} aria-label={tile.alt}>
      {image}
    </Link>
  ) : (
    <div className={frame}>{image}</div>
  );
}

export default function HeroSection({
  eyebrow,
  heading,
  subheading,
  primary,
  secondary,
  tiles,
}: {
  eyebrow: string;
  heading: string;
  subheading: string;
  primary: { href: string; label: string };
  secondary?: { href: string; label: string };
  tiles: HeroTile[];
}) {
  // Always four tiles: repeat what we have, so the collage keeps its shape.
  const t = Array.from({ length: 4 }, (_, i) => tiles[i % Math.max(tiles.length, 1)]);
  const hasTiles = tiles.length > 0;

  return (
    <section className="relative overflow-hidden bg-[linear-gradient(100deg,#4a1d63_0%,#8e2f6b_22%,#d9555f_45%,#ee8a4a_62%,#e9b44c_74%,#2aa39b_92%,#14877f_100%)]">
      <TilePattern
        id="hero-tiles-left"
        className="pointer-events-none absolute inset-y-0 left-0 h-full w-40 text-white/[0.13] [mask-image:linear-gradient(to_right,black,transparent)] sm:w-56"
      />
      <TilePattern
        id="hero-tiles-right"
        className="pointer-events-none absolute inset-y-0 right-0 hidden h-full w-56 text-white/[0.13] [mask-image:linear-gradient(to_left,black,transparent)] md:block"
      />
      <Rings className="pointer-events-none absolute -right-10 -top-10 hidden h-48 w-48 text-white/15 md:block" />
      <Rings className="pointer-events-none absolute bottom-[-60px] left-[52%] hidden h-40 w-40 text-white/15 md:block" />

      <div className="relative mx-auto grid max-w-6xl items-center gap-8 px-4 py-10 sm:px-6 md:grid-cols-[1.2fr_0.8fr] md:gap-10 md:py-12 lg:py-14">
        <div>
          <p className="text-sm font-bold uppercase tracking-wide text-[#fcd34d] sm:text-base">
            {eyebrow}
          </p>
          <h1 className="mt-3 text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl md:text-[2rem] lg:text-[2.4rem]">
            {heading}
          </h1>
          <p className="mt-4 max-w-md whitespace-pre-line text-base leading-relaxed text-white/90">
            {subheading}
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href={primary.href}
              className="rounded-md bg-[#fbbf24] px-5 py-2.5 text-sm font-semibold text-[#3b1d0f] shadow-lg shadow-black/15 transition hover:bg-[#f59e0b]"
            >
              {primary.label}
            </Link>
            {secondary && (
              <Link
                href={secondary.href}
                className="rounded-md border border-white/80 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                {secondary.label}
              </Link>
            )}
          </div>
        </div>

        {hasTiles && (
          <div className="mx-auto flex w-full max-w-[340px] items-center gap-3 pb-6 sm:max-w-[400px] md:ml-auto md:mr-0 md:pb-4 lg:max-w-[380px]">
            <Tile tile={t[0]} priority className="aspect-[4/5] w-1/3" />
            <div className="flex w-1/3 -translate-y-4 flex-col gap-3">
              <Tile tile={t[1]} className="aspect-square w-full" />
              <Tile tile={t[2]} className="aspect-[5/4] w-full" />
            </div>
            <Tile tile={t[3]} className="aspect-[4/5] w-1/3 translate-y-6" />
          </div>
        )}
      </div>
    </section>
  );
}
