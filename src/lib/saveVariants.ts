import type { Prisma } from "@/generated/prisma/client";
import {
  cleanOptions,
  combinations,
  parseVariantOptions,
  variantKey,
  type OptionInput,
  type VariantOptions,
} from "@/lib/variants";

export type VariantInput = {
  options: VariantOptions;
  price?: number | null;
  stock?: number;
  sku?: string | null;
  imageUrl?: string | null;
};

export class VariantInputError extends Error {}

function toNonNegativeInt(value: unknown, field: string): number {
  const n = Number(value ?? 0);
  if (!Number.isInteger(n) || n < 0) {
    throw new VariantInputError(`${field} must be a whole number of 0 or more`);
  }
  return n;
}

/**
 * Replaces a product's options and brings its variants in line with them:
 * one variant per combination of option values. Variants whose combination
 * still exists keep their id, so carts and past orders that point at them stay
 * valid. Returns the product's total stock, or null when it has no options
 * (its own stock field is then used as before).
 */
export async function saveProductVariants(
  tx: Prisma.TransactionClient,
  productId: string,
  rawOptions: OptionInput[],
  rawVariants: VariantInput[]
): Promise<number | null> {
  const options = cleanOptions(rawOptions);

  await tx.productOption.deleteMany({ where: { productId } });
  if (options.length > 0) {
    await tx.productOption.createMany({
      data: options.map((o, position) => ({
        productId,
        name: o.name,
        values: o.values,
        position,
      })),
    });
  }

  const existing = await tx.productVariant.findMany({ where: { productId } });
  const existingByKey = new Map(
    existing.map((v) => [variantKey(parseVariantOptions(v.options)), v])
  );

  if (options.length === 0) {
    await tx.productVariant.deleteMany({ where: { productId } });
    return null;
  }

  const inputByKey = new Map(rawVariants.map((v) => [variantKey(v.options ?? {}), v]));
  const keep = new Set<string>();
  let totalStock = 0;

  const combos = combinations(options);
  for (const [position, combo] of combos.entries()) {
    const key = variantKey(combo);
    const input = inputByKey.get(key);
    const data = {
      options: combo,
      price:
        input?.price === null || input?.price === undefined
          ? null
          : toNonNegativeInt(input.price, "Variant price"),
      stock: toNonNegativeInt(input?.stock, "Variant stock"),
      sku: input?.sku?.trim() || null,
      imageUrl: input?.imageUrl || null,
      position,
    };
    totalStock += data.stock;

    const match = existingByKey.get(key);
    if (match) {
      keep.add(match.id);
      await tx.productVariant.update({ where: { id: match.id }, data });
    } else {
      const created = await tx.productVariant.create({ data: { ...data, productId } });
      keep.add(created.id);
    }
  }

  await tx.productVariant.deleteMany({
    where: { productId, id: { notIn: [...keep] } },
  });

  return totalStock;
}
