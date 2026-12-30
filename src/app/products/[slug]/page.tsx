import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getPrisma } from "@/lib/db";
import { storeProductInclude, toStoreProduct } from "@/lib/products";
import ProductView from "@/components/ProductView";

export const dynamicParams = true;
export const revalidate = 60;

export async function generateStaticParams() {
  const products = await getPrisma().product.findMany({
    where: { isActive: true },
    select: { slug: true },
  });
  return products.map((p) => ({ slug: p.slug }));
}

async function getProduct(slug: string) {
  return getPrisma().product.findUnique({
    where: { slug },
    include: storeProductInclude,
  });
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) return {};

  return {
    title: product.seoTitle ?? product.name,
    description: product.seoDescription ?? product.description,
    openGraph: product.images[0] ? { images: [product.images[0].url] } : undefined,
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();

  return <ProductView product={toStoreProduct(product)} />;
}
