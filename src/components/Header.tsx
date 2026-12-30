"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/context/CartContext";

type Category = { name: string; slug: string };

function CartIcon() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 4h2l2.4 11.2a1 1 0 0 0 1 .8h8.9a1 1 0 0 0 1-.8L20 8H6.2" />
      <circle cx="9.5" cy="20" r="1.3" />
      <circle cx="17" cy="20" r="1.3" />
    </svg>
  );
}

export default function Header({
  siteName,
  logoUrl,
  categories,
}: {
  siteName: string;
  logoUrl?: string | null;
  categories: Category[];
}) {
  const { totalItems } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const close = () => setMenuOpen(false);

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-surface/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6 sm:py-4">
        <Link href="/" onClick={close} className="flex min-w-0 items-center gap-2">
          {logoUrl ? (
            <Image
              src={logoUrl}
              alt=""
              width={32}
              height={32}
              className="shrink-0 rounded"
              unoptimized
            />
          ) : null}
          <span className="truncate text-lg font-bold tracking-tight text-foreground">
            {siteName}
          </span>
        </Link>

        <nav className="hidden items-center gap-6 text-sm font-medium text-foreground md:flex">
          <Link href="/" className="transition hover:text-accent">
            Shop
          </Link>
          {categories.slice(0, 5).map((category) => (
            <Link
              key={category.slug}
              href={`/category/${category.slug}`}
              className="whitespace-nowrap transition hover:text-accent"
            >
              {category.name}
            </Link>
          ))}
          <Link href="/track-order" className="whitespace-nowrap transition hover:text-accent">
            Track Order
          </Link>
        </nav>

        <div className="flex items-center gap-1">
          <Link
            href="/cart"
            onClick={close}
            aria-label={`Cart${totalItems > 0 ? `, ${totalItems} items` : ""}`}
            className="relative flex h-10 w-10 items-center justify-center rounded-lg text-foreground transition hover:text-accent"
          >
            <CartIcon />
            {totalItems > 0 && (
              <span className="absolute right-0.5 top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-[11px] font-bold text-accent-foreground">
                {totalItems}
              </span>
            )}
          </Link>
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            className="flex h-10 w-10 items-center justify-center rounded-lg text-foreground transition hover:text-accent md:hidden"
          >
            <svg aria-hidden viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round">
              {menuOpen ? (
                <path d="M6 6l12 12M18 6L6 18" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          id="mobile-menu"
          className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-border bg-surface px-4 pb-4 md:hidden"
        >
          <ul className="flex flex-col py-2 text-base font-medium text-foreground">
            <li>
              <Link href="/" onClick={close} className="block py-3 hover:text-accent">
                Shop all
              </Link>
            </li>
            {categories.map((category) => (
              <li key={category.slug}>
                <Link
                  href={`/category/${category.slug}`}
                  onClick={close}
                  className="block py-3 hover:text-accent"
                >
                  {category.name}
                </Link>
              </li>
            ))}
          </ul>
          <ul className="flex flex-col border-t border-border pt-2 text-sm text-muted">
            {[
              ["/track-order", "Track Order"],
              ["/contact", "Contact Us"],
              ["/faq", "FAQ"],
            ].map(([href, label]) => (
              <li key={href}>
                <Link href={href} onClick={close} className="block py-2.5 hover:text-accent">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
