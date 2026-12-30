import type { OptionInput, StoreVariant } from "@/lib/variants";

export type CartProduct = {
  id: string;
  slug: string;
  name: string;
  price: number;
  image: string;
  // Set when the shopper picked options such as size or color.
  variantId?: string;
  variantLabel?: string;
};

export type StoreProduct = {
  id: string;
  slug: string;
  name: string;
  description: string;
  price: number;
  originalPrice: number | null;
  rating: number;
  reviewCount: number;
  features: string[];
  stock: number;
  category: { name: string; slug: string };
  images: { url: string; altText: string | null }[];
  options?: OptionInput[];
  variants?: StoreVariant[];
};
