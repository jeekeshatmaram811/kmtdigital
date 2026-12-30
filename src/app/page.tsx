import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import { getPrisma } from "@/lib/db";
import { discountPercent } from "@/lib/format";
import { storeProductInclude, toStoreProduct } from "@/lib/products";
import HeroSection, { type HeroTile } from "@/components/HeroSection";

export const revalidate = 60;

const DEFAULT_EYEBROW = "Colour your world";
const DEFAULT_HEADING = "Artisanal Home Decor, Modern Kitchenware & Trending Clothing";
const DEFAULT_SUBHEADING =
  "Curated collections to brighten every corner of your life. Handcrafted, stylish, and made for modern living.";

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
    <div className="mb-6 flex items-end justify-between gap-4 sm:mb-8">
      <div className="min-w-0">
        <h2 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">{title}</h2>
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
  const prisma = getPrisma();
  const [rows, settings, firstCategory] = await Promise.all([
    prisma.product.findMany({
      where: { isActive: true },
      include: storeProductInclude,
      orderBy: { createdAt: "desc" },
    }),
    prisma.siteSettings.findUnique({
      where: { id: 1 },
      select: { heroImageUrl: true, heroHeading: true, heroSubheading: true },
    }),
    prisma.category.findFirst({
      where: { isActive: true },
      orderBy: { displayOrder: "asc" },
      select: { name: true, slug: true },
    }),
  ]);
  const products = rows.map(toStoreProduct);

  const byDiscount = [...products]
    .filter((p) => discountPercent(p.price, p.originalPrice ?? undefined) > 0)
    .sort(
      (a, b) =>
        discountPercent(b.price, b.originalPrice ?? undefined) -
        discountPercent(a.price, a.originalPrice ?? undefined)
    );

  // With a small catalog, showing a deals rail *and* the full grid repeats the
  // same products. Split them instead so every product appears exactly once,
  // and fall back to a single grid when there aren't enough to fill both.
  const topDeals = byDiscount.slice(0, 4);
  const useSplit = products.length >= 8 && topDeals.length === 4;
  const deals = useSplit ? topDeals : [];
  const dealIds = new Set(deals.map((d) => d.id));
  const rest = useSplit ? products.filter((p) => !dealIds.has(p.id)) : products;

  // The collage: an uploaded hero photo first, then one photo per product.
  const heroTiles: HeroTile[] = [
    ...(settings?.heroImageUrl ? [{ src: settings.heroImageUrl, alt: "" }] : []),
    ...products
      .filter((p) => p.images[0])
      .map((p) => ({ src: p.images[0].url, alt: p.name, href: `/products/${p.slug}` })),
  ].slice(0, 4);

  return (
    <div>
      <HeroSection
        eyebrow={DEFAULT_EYEBROW}
        heading={settings?.heroHeading || DEFAULT_HEADING}
        subheading={settings?.heroSubheading || DEFAULT_SUBHEADING}
        primary={
          firstCategory
            ? { href: `/category/${firstCategory.slug}`, label: `Shop ${firstCategory.name}` }
            : { href: "#shop", label: "Shop now" }
        }
        secondary={
          deals.length > 0
            ? { href: "#deals", label: "View Today's Deals" }
            : { href: "#shop", label: "Explore New Arrivals" }
        }
        tiles={heroTiles}
      />

      {/* Perks */}
      <section className="border-b border-border bg-surface">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-x-4 gap-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:grid-cols-4">
          {perks.map((perk) => (
            <div key={perk.title} className="flex items-start gap-3">
              <span
                aria-hidden
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent/10 text-base sm:h-10 sm:w-10 sm:text-lg"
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
          <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
            <SectionHeading
              title="Today's deals"
              subtitle="The biggest savings in the store right now"
              action={{ href: "#shop", label: "Browse everything" }}
            />
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
              {deals.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* All products */}
      <section id="shop" className="scroll-mt-20 border-t border-border bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
          <SectionHeading
            title={useSplit ? "More to explore" : "All products"}
            subtitle={
              products.length > 0
                ? `${products.length} ${products.length === 1 ? "item" : "items"} in the store`
                : undefined
            }
          />
          {rest.length > 0 ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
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
        <div className="mx-auto max-w-6xl px-4 py-10 text-center sm:px-6 sm:py-14">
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
