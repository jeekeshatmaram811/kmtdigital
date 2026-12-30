// Shared helpers for product options (Size, Color, …) and their variants.

export type OptionInput = { name: string; values: string[] };

// The option values that pick out one variant, e.g. { Size: "M", Color: "Red" }.
export type VariantOptions = Record<string, string>;

export type StoreVariant = {
  id: string;
  options: VariantOptions;
  price: number | null;
  stock: number;
  sku: string | null;
  imageUrl: string | null;
};

/** Drops blank names/values and duplicate values, keeping the admin's order. */
export function cleanOptions(options: OptionInput[]): OptionInput[] {
  const seenNames = new Set<string>();
  const result: OptionInput[] = [];
  for (const option of options) {
    const name = option.name.trim();
    if (!name || seenNames.has(name.toLowerCase())) continue;
    const values = [...new Set(option.values.map((v) => v.trim()).filter(Boolean))];
    if (values.length === 0) continue;
    seenNames.add(name.toLowerCase());
    result.push({ name, values });
  }
  return result;
}

/** Every combination of option values, in option order. */
export function combinations(options: OptionInput[]): VariantOptions[] {
  return options.reduce<VariantOptions[]>(
    (combos, option) =>
      combos.flatMap((combo) =>
        option.values.map((value) => ({ ...combo, [option.name]: value }))
      ),
    [{}]
  );
}

/** A stable identity for a combination, independent of key order. */
export function variantKey(options: VariantOptions): string {
  return Object.keys(options)
    .sort()
    .map((name) => `${name}=${options[name]}`)
    .join("|");
}

const COLOR_CODE = /#[0-9a-f]{3,8}\b/i;

/** Splits "Navy #1e3a8a" into what shoppers read and the swatch color code. */
export function splitColorCode(value: string): { text: string; code: string | null } {
  const code = value.match(COLOR_CODE)?.[0] ?? null;
  if (!code) return { text: value, code: null };
  return { text: value.replace(code, "").replace(/\s+/g, " ").trim() || code, code };
}

/** "Size: M / Color: Navy", following the product's option order when given. */
export function variantLabel(options: VariantOptions, order?: string[]): string {
  const names = order?.filter((n) => n in options) ?? Object.keys(options);
  return names.map((name) => `${name}: ${splitColorCode(options[name]).text}`).join(" / ");
}

/** Narrows the JSON column Prisma returns into option values. */
export function parseVariantOptions(value: unknown): VariantOptions {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const result: VariantOptions = {};
  for (const [key, v] of Object.entries(value as Record<string, unknown>)) {
    if (typeof v === "string") result[key] = v;
  }
  return result;
}

export function toStoreVariants(
  variants: {
    id: string;
    options: unknown;
    price: number | null;
    stock: number;
    sku: string | null;
    imageUrl: string | null;
  }[]
): StoreVariant[] {
  return variants.map((v) => ({
    id: v.id,
    options: parseVariantOptions(v.options),
    price: v.price,
    stock: v.stock,
    sku: v.sku,
    imageUrl: v.imageUrl,
  }));
}

/** The lowest and highest price a shopper can pay for a product. */
export function priceRange(
  basePrice: number,
  variants: { price: number | null }[]
): { min: number; max: number } {
  if (variants.length === 0) return { min: basePrice, max: basePrice };
  const prices = variants.map((v) => v.price ?? basePrice);
  return { min: Math.min(...prices), max: Math.max(...prices) };
}
