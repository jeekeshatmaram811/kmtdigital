import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getPrisma } from "@/lib/db";
import { slugify } from "@/lib/slugify";
import { saveProductVariants, VariantInputError, type VariantInput } from "@/lib/saveVariants";
import type { OptionInput } from "@/lib/variants";

type ImageInput = { url: string; altText?: string };

type ProductInput = {
  name?: string;
  slug?: string;
  description?: string;
  price?: number;
  originalPrice?: number | null;
  sku?: string | null;
  stock?: number;
  isActive?: boolean;
  rating?: number;
  reviewCount?: number;
  features?: string[];
  seoTitle?: string | null;
  seoDescription?: string | null;
  categoryId?: string;
  images?: ImageInput[];
  options?: OptionInput[];
  variants?: VariantInput[];
};

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  let body: ProductInput;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (body.price !== undefined && body.price < 0) {
    return NextResponse.json({ error: "price must be non-negative" }, { status: 400 });
  }

  try {
    const prisma = getPrisma();

    const product = await prisma.$transaction(async (tx) => {
      if (body.images !== undefined) {
        await tx.productImage.deleteMany({ where: { productId: id } });
      }

      // With options, stock lives on each variant and the product holds the total.
      let variantStock: number | null = null;
      if (body.options !== undefined) {
        variantStock = await saveProductVariants(tx, id, body.options, body.variants ?? []);
      }

      return tx.product.update({
        where: { id },
        data: {
          ...(body.name !== undefined && { name: body.name }),
          ...(body.slug !== undefined && { slug: slugify(body.slug) }),
          ...(body.description !== undefined && { description: body.description }),
          ...(body.price !== undefined && { price: body.price }),
          ...(body.originalPrice !== undefined && { originalPrice: body.originalPrice }),
          ...(body.sku !== undefined && { sku: body.sku }),
          ...(variantStock !== null
            ? { stock: variantStock }
            : body.stock !== undefined && { stock: body.stock }),
          ...(body.isActive !== undefined && { isActive: body.isActive }),
          ...(body.rating !== undefined && { rating: body.rating }),
          ...(body.reviewCount !== undefined && { reviewCount: body.reviewCount }),
          ...(body.features !== undefined && { features: body.features }),
          ...(body.seoTitle !== undefined && { seoTitle: body.seoTitle }),
          ...(body.seoDescription !== undefined && { seoDescription: body.seoDescription }),
          ...(body.categoryId !== undefined && { categoryId: body.categoryId }),
          ...(body.images !== undefined && {
            images: {
              create: body.images.map((image, index) => ({
                url: image.url,
                altText: image.altText,
                position: index,
              })),
            },
          }),
        },
        include: { images: true, category: true, options: true, variants: true },
      });
    });

    revalidatePath("/", "layout");
    return NextResponse.json(product);
  } catch (error) {
    if (error instanceof VariantInputError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    return NextResponse.json(
      { error: "Could not update product" },
      { status: 400 }
    );
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  try {
    await getPrisma().product.delete({ where: { id } });
    revalidatePath("/", "layout");
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }
}
