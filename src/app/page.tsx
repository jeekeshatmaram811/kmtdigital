import Link from "next/link";
import Image from "next/image";
import ProductCard from "@/components/ProductCard";
import { getPrisma } from "@/lib/db";
import { formatPrice, discountPercent } from "@/lib/format";

export const revalidate = 60;

const perks = [
  { icon: "🚚", title: "Free shipping", note: "On orders over ₹999" },
  { icon: "🛡️", title: "1-year warranty", note: "On every product" },
  { icon: "↩️", title: "7-day returns", note: "Easy, no-fuss process" },
  { icon: "🔒", title: "Secure payments", note: "UPI, cards & netbanking" },
];

function SectionHeading({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: { href: string; label: string };
}) {
  return (
    <div className="mb-8 flex items-end justify-between gap-4">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-foreground">{title}</h2>
        {subtitle && <p className="mt-1.5 text-sm text-muted">{subtitle}</p>}
      </div>
      {action && (
        <Link
          href={action.href}
          className="shrink-0 text-sm font-medium text-accent transition hover:underline"
        >
          {action.label} →
        </Link>
      )}
    </div>
  );
}

export default async function Home() {
  const products = await getPrisma().product.findMany({
    where: { isActive: true },
    include: { images: { orderBy: { position: "asc" } }, category: true },
    orderBy: { createdAt: "desc" },
  });

  const byDiscount = [...products]
    .filter((p) => discountPercent(p.price, p.originalPrice ?? undefined) > 0)
    .sort(
      (a, b) =>
        discountPercent(b.price, b.originalPrice ?? undefined) -
        discountPercent(a.price, a.originalPrice ?? undefined)
    );

  const featured = byDiscount.find((p) => p.stock > 0) ?? products[0];

  // With a small catalog, showing a deals rail *and* the full grid repeats the
  // same products. Split them instead so every product appears exactly once,
  // and fall back to a single grid when there aren't enough to fill both.
  const topDeals = byDiscount.slice(0, 4);
  const useSplit = products.length >= 8 && topDeals.length === 4;
  const deals = useSplit ? topDeals : [];
  const dealIds = new Set(deals.map((d) => d.id));
  const rest = useSplit ? products.filter((p) => !dealIds.has(p.id)) : products;

  const avgRating =
    products.length > 0
      ? products.reduce((sum, p) => sum + p.rating, 0) / products.length
      : 0;

  const featuredImage =
    featured?.images[0]?.url ?? "https://placehold.co/600x600?text=No+Image";
  const featuredDiscount = featured
    ? discountPercent(featured.price, featured.originalPrice ?? undefined)
    : 0;

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border bg-gradient-to-br from-surface via-background to-surface-2">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-accent/10 blur-3xl"
        />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-6 py-16 md:grid-cols-[1.05fr_0.95fr] md:py-20">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-accent/25 bg-accent/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-accent">
              Curated electronics
            </span>
            <h1 className="mt-5 text-4xl font-bold leading-[1.1] tracking-tight text-foreground sm:text-5xl">
              Gear that keeps up with your everyday.
            </h1>
            <p className="mt-5 max-w-md text-base leading-relaxed text-muted">
              Headphones, smartwatches, sunglasses and more — handpicked, fairly
              priced, and shipped fast across India.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="#shop"
                className="rounded-lg bg-accent px-6 py-3 text-sm font-semibold text-accent-foreground transition hover:bg-accent-hover"
              >
                Shop all products
              </Link>
              {deals.length > 0 && (
                <Link
                  href="#deals"
                  className="rounded-lg border border-border bg-surface px-6 py-3 text-sm font-semibold text-foreground transition hover:border-accent hover:text-accent"
                >
                  View today&apos;s deals
                </Link>
              )}
            </div>

            {products.length > 0 && (
              <div className="mt-10 flex gap-8 border-t border-border pt-6">
                <div>
                  <p className="text-2xl font-bold text-foreground">
                    {products.length}
                  </p>
                  <p className="text-xs uppercase tracking-wide text-muted">
                    Products
                  </p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">
                    {avgRating.toFixed(1)}★
                  </p>
                  <p className="text-xs uppercase tracking-wide text-muted">
                    Avg rating
                  </p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">Free</p>
                  <p className="text-xs uppercase tracking-wide text-muted">
                    Shipping over ₹999
                  </p>
                </div>
              </div>
            )}
          </div>

          {featured && (
            <div className="relative pb-12 md:pb-14">
              <Link href={`/products/${featured.slug}`} className="group block">
                <div className="relative aspect-square overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl shadow-black/5">
                  {featuredDiscount > 0 && (
                    <span className="absolute left-4 top-4 z-10 rounded-full bg-accent px-3 py-1.5 text-xs font-bold text-accent-foreground">
                      {featuredDiscount}% OFF
                    </span>
                  )}
                  <Image
                    src={featuredImage}
                    alt={featured.name}
                    fill
                    priority
                    className="object-cover transition duration-500 group-hover:scale-[1.03]"
                    unoptimized
                  />
                </div>

                <div className="absolute -bottom-0 left-1/2 w-[88%] -translate-x-1/2 rounded-xl border border-border bg-surface p-4 shadow-xl shadow-black/10">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-accent">
                    Featured deal
                  </p>
                  <p className="mt-1 truncate text-sm font-semibold text-foreground">
                    {featured.name}
                  </p>
                  <div className="mt-1 flex items-baseline gap-2">
                    <span className="text-lg font-bold text-foreground">
                      {formatPrice(featured.price)}
                    </span>
                    {featured.originalPrice && (
                      <span className="text-sm text-muted line-through">
                        {formatPrice(featured.originalPrice)}
                      </span>
                    )}
                  </div>
                </div>
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Perks */}
      <section className="border-b border-border bg-surface">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-6 py-8 lg:grid-cols-4">
          {perks.map((perk) => (
            <div key={perk.title} className="flex items-start gap-3">
              <span
                aria-hidden
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent/10 text-lg"
              >
                {perk.icon}
              </span>
              <div>
                <p className="text-sm font-semibold text-foreground">{perk.title}</p>
                <p className="text-xs text-muted">{perk.note}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Deals */}
      {deals.length > 0 && (
        <section id="deals" className="scroll-mt-20">
          <div className="mx-auto max-w-6xl px-6 py-14">
            <SectionHeading
              title="Today's deals"
              subtitle="The biggest savings in the store right now"
              action={{ href: "#shop", label: "Browse everything" }}
            />
            <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
              {deals.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* All products */}
      <section id="shop" className="scroll-mt-20 border-t border-border bg-surface">
        <div className="mx-auto max-w-6xl px-6 py-14">
          <SectionHeading
            title={useSplit ? "More to explore" : "All products"}
            subtitle={
              products.length > 0
                ? `${products.length} ${products.length === 1 ? "item" : "items"} in the store`
                : undefined
            }
          />
          {rest.length > 0 ? (
            <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
              {rest.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <p className="py-16 text-center text-muted">
              No products available right now — check back soon.
            </p>
          )}
        </div>
      </section>

      {/* Help band */}
      <section className="border-t border-border">
        <div className="mx-auto max-w-6xl px-6 py-14 text-center">
          <h2 className="text-xl font-bold tracking-tight text-foreground">
            Need a hand choosing?
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted">
            Questions about a product, an order, or a return — we&apos;re happy to
            help.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/contact"
              className="rounded-lg border border-border bg-surface px-5 py-2.5 text-sm font-medium text-foreground transition hover:border-accent hover:text-accent"
            >
              Contact us
            </Link>
            <Link
              href="/faq"
              className="rounded-lg border border-border bg-surface px-5 py-2.5 text-sm font-medium text-foreground transition hover:border-accent hover:text-accent"
            >
              Read the FAQ
            </Link>
            <Link
              href="/track-order"
              className="rounded-lg border border-border bg-surface px-5 py-2.5 text-sm font-medium text-foreground transition hover:border-accent hover:text-accent"
            >
              Track an order
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
