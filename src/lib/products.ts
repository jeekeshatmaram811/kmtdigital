import type { Prisma } from "@/generated/prisma/client";
import type { StoreProduct } from "@/lib/types";
import { toStoreVariants } from "@/lib/variants";

// What the storefront loads for each product it shows.
export const storeProductInclude = {
  images: { orderBy: { position: "asc" } },
  category: true,
  options: { orderBy: { position: "asc" } },
  variants: { orderBy: { position: "asc" } },
} satisfies Prisma.ProductInclude;

type ProductWithStoreData = Prisma.ProductGetPayload<{
  include: typeof storeProductInclude;
}>;

export function toStoreProduct(product: ProductWithStoreData): StoreProduct {
  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    description: product.description,
    price: product.price,
    originalPrice: product.originalPrice,
    rating: product.rating,
    reviewCount: product.reviewCount,
    features: product.features,
    stock: product.stock,
    category: { name: product.category.name, slug: product.category.slug },
    images: product.images.map((i) => ({ url: i.url, altText: i.altText })),
    options: product.options.map((o) => ({ name: o.name, values: o.values })),
    variants: toStoreVariants(product.variants),
  };
}
