import { notFound } from "next/navigation";
import { getPrisma } from "@/lib/db";
import ProductForm from "@/components/admin/ProductForm";
import { toStoreVariants } from "@/lib/variants";

export const dynamic = "force-dynamic";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const prisma = getPrisma();

  const [product, categories] = await Promise.all([
    prisma.product.findUnique({
      where: { id },
      include: {
        images: { orderBy: { position: "asc" } },
        options: { orderBy: { position: "asc" } },
        variants: { orderBy: { position: "asc" } },
      },
    }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
  ]);

  if (!product) notFound();

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-10">
      <h1 className="mb-6 text-2xl font-bold text-foreground">
        Edit Product
      </h1>
      <ProductForm
        categories={categories}
        initialProduct={{
          ...product,
          options: product.options.map((o) => ({ name: o.name, values: o.values })),
          variants: toStoreVariants(product.variants),
        }}
      />
    </div>
  );
}
