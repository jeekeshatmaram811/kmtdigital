"use client";

import { useState } from "react";
import Image from "next/image";
import {
  cleanOptions,
  combinations,
  splitColorCode,
  variantKey,
  variantLabel,
  type OptionInput,
  type VariantOptions,
} from "@/lib/variants";

export type EditableOption = { name: string; values: string[]; draft: string };
export type VariantRow = { price: string; stock: string; sku: string; imageUrl: string };

const SUGGESTED_NAMES = ["Size", "Color", "Material", "Style", "Pack of", "Capacity"];
const MAX_OPTIONS = 3;
const MAX_COMBINATIONS = 100;

const inputClass =
  "w-full min-w-0 rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted focus:border-accent focus:outline-none";

/** Options with any half-typed value committed, ready to save or preview. */
export function finalOptions(options: EditableOption[]): OptionInput[] {
  return cleanOptions(
    options.map((o) => ({
      name: o.name,
      values: [...o.values, ...o.draft.split(",")],
    }))
  );
}

export function variantPayload(
  options: EditableOption[],
  rows: Record<string, VariantRow>
) {
  return combinations(finalOptions(options)).map((combo) => {
    const row = rows[variantKey(combo)];
    return {
      options: combo,
      price: row?.price ? Number(row.price) : null,
      stock: Number(row?.stock || 0),
      sku: row?.sku || null,
      imageUrl: row?.imageUrl || null,
    };
  });
}

export default function VariantEditor({
  options,
  onOptionsChange,
  rows,
  onRowsChange,
  basePrice,
  images,
}: {
  options: EditableOption[];
  onOptionsChange: (options: EditableOption[]) => void;
  rows: Record<string, VariantRow>;
  onRowsChange: (rows: Record<string, VariantRow>) => void;
  basePrice: string;
  images: { url: string }[];
}) {
  const [bulkPrice, setBulkPrice] = useState("");
  const [bulkStock, setBulkStock] = useState("");

  const cleaned = finalOptions(options);
  const combos: VariantOptions[] = cleaned.length > 0 ? combinations(cleaned) : [];
  const tooMany = combos.length > MAX_COMBINATIONS;
  const optionOrder = cleaned.map((o) => o.name);

  function updateOption(index: number, patch: Partial<EditableOption>) {
    onOptionsChange(options.map((o, i) => (i === index ? { ...o, ...patch } : o)));
  }

  function commitDraft(index: number) {
    const option = options[index];
    const added = option.draft
      .split(",")
      .map((v) => v.trim())
      .filter((v) => v && !option.values.includes(v));
    updateOption(index, { values: [...option.values, ...added], draft: "" });
  }

  function updateRow(key: string, patch: Partial<VariantRow>) {
    const current = rows[key] ?? { price: "", stock: "0", sku: "", imageUrl: "" };
    onRowsChange({ ...rows, [key]: { ...current, ...patch } });
  }

  function applyToAll(patch: Partial<VariantRow>) {
    const next = { ...rows };
    for (const combo of combos) {
      const key = variantKey(combo);
      next[key] = { ...(next[key] ?? { price: "", stock: "0", sku: "", imageUrl: "" }), ...patch };
    }
    onRowsChange(next);
  }

  const totalStock = combos.reduce(
    (sum, combo) => sum + Number(rows[variantKey(combo)]?.stock || 0),
    0
  );

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-muted">
        Add choices like size or color. Each combination gets its own price,
        stock and photo. Leave this empty for products that come in one version.
      </p>

      <datalist id="option-name-suggestions">
        {SUGGESTED_NAMES.map((n) => (
          <option key={n} value={n} />
        ))}
      </datalist>

      {options.map((option, index) => (
        <div
          key={index}
          className="flex flex-col gap-3 rounded-lg border border-border bg-background p-3 sm:p-4"
        >
          <div className="flex items-center gap-2">
            <input
              list="option-name-suggestions"
              value={option.name}
              onChange={(e) => updateOption(index, { name: e.target.value })}
              placeholder="Option name, e.g. Size"
              className={`${inputClass} sm:max-w-56`}
            />
            <button
              type="button"
              onClick={() => onOptionsChange(options.filter((_, i) => i !== index))}
              className="ml-auto shrink-0 text-sm text-muted hover:text-danger"
            >
              Remove
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {option.values.map((value) => (
              <span
                key={value}
                className="flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1 text-sm text-foreground"
              >
                {value}
                <button
                  type="button"
                  aria-label={`Remove ${value}`}
                  onClick={() =>
                    updateOption(index, { values: option.values.filter((v) => v !== value) })
                  }
                  className="text-muted hover:text-danger"
                >
                  ×
                </button>
              </span>
            ))}
            <input
              value={option.draft}
              onChange={(e) => updateOption(index, { draft: e.target.value })}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === ",") {
                  e.preventDefault();
                  commitDraft(index);
                } else if (e.key === "Backspace" && !option.draft && option.values.length) {
                  updateOption(index, { values: option.values.slice(0, -1) });
                }
              }}
              onBlur={() => commitDraft(index)}
              placeholder={
                option.values.length ? "Add another…" : "Type a value and press Enter, e.g. S, M, L"
              }
              className={`${inputClass} min-w-40 flex-1`}
            />
          </div>
          {/colou?r/i.test(option.name) && (
            <p className="text-xs text-muted">
              Tip: add a color code to set the swatch exactly, e.g. <code>Navy #1e3a8a</code>.
            </p>
          )}
        </div>
      ))}

      {options.length < MAX_OPTIONS && (
        <button
          type="button"
          onClick={() =>
            onOptionsChange([
              ...options,
              {
                name: options.length === 0 ? "Size" : options.length === 1 ? "Color" : "",
                values: [],
                draft: "",
              },
            ])
          }
          className="w-fit rounded-md border border-dashed border-border px-4 py-2 text-sm text-accent transition hover:border-accent"
        >
          + Add option{options.length === 0 ? " (size, color…)" : ""}
        </button>
      )}

      {tooMany && (
        <p className="rounded-md border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger">
          That makes {combos.length} combinations. Keep it to {MAX_COMBINATIONS} or
          fewer by removing some values.
        </p>
      )}

      {combos.length > 0 && !tooMany && (
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-end gap-3 rounded-lg bg-surface-2 p-3 text-sm">
            <span className="w-full font-medium text-foreground sm:w-auto">
              Set for all {combos.length}:
            </span>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={0}
                value={bulkPrice}
                onChange={(e) => setBulkPrice(e.target.value)}
                placeholder="Price ₹"
                className={`${inputClass} w-28`}
              />
              <button
                type="button"
                onClick={() => applyToAll({ price: bulkPrice })}
                className="rounded-md border border-border bg-surface px-3 py-2 text-foreground hover:border-accent"
              >
                Apply
              </button>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={0}
                value={bulkStock}
                onChange={(e) => setBulkStock(e.target.value)}
                placeholder="Stock"
                className={`${inputClass} w-24`}
              />
              <button
                type="button"
                onClick={() => applyToAll({ stock: bulkStock || "0" })}
                className="rounded-md border border-border bg-surface px-3 py-2 text-foreground hover:border-accent"
              >
                Apply
              </button>
            </div>
          </div>

          <div className="overflow-x-auto rounded-lg border border-border">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead className="bg-surface text-xs uppercase tracking-wide text-muted">
                <tr>
                  <th className="px-3 py-2.5">Variant</th>
                  <th className="px-3 py-2.5">Price (₹)</th>
                  <th className="px-3 py-2.5">Stock</th>
                  <th className="px-3 py-2.5">SKU</th>
                  <th className="px-3 py-2.5">Photo</th>
                </tr>
              </thead>
              <tbody>
                {combos.map((combo) => {
                  const key = variantKey(combo);
                  const row = rows[key] ?? { price: "", stock: "0", sku: "", imageUrl: "" };
                  return (
                    <tr key={key} className="border-t border-border bg-background">
                      <td className="px-3 py-2 font-medium text-foreground">
                        {optionOrder.map((n) => splitColorCode(combo[n]).text).join(" / ")}
                      </td>
                      <td className="px-3 py-2">
                        <input
                          type="number"
                          min={0}
                          value={row.price}
                          onChange={(e) => updateRow(key, { price: e.target.value })}
                          placeholder={basePrice || "Same"}
                          aria-label={`Price for ${variantLabel(combo, optionOrder)}`}
                          className={`${inputClass} w-24`}
                        />
                      </td>
                      <td className="px-3 py-2">
                        <input
                          type="number"
                          min={0}
                          value={row.stock}
                          onChange={(e) => updateRow(key, { stock: e.target.value })}
                          aria-label={`Stock for ${variantLabel(combo, optionOrder)}`}
                          className={`${inputClass} w-20`}
                        />
                      </td>
                      <td className="px-3 py-2">
                        <input
                          value={row.sku}
                          onChange={(e) => updateRow(key, { sku: e.target.value })}
                          aria-label={`SKU for ${variantLabel(combo, optionOrder)}`}
                          className={`${inputClass} w-28`}
                        />
                      </td>
                      <td className="px-3 py-2">
                        <div className="flex items-center gap-2">
                          <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded border border-border bg-surface-2">
                            {row.imageUrl && (
                              <Image src={row.imageUrl} alt="" fill sizes="36px" className="object-cover" unoptimized />
                            )}
                          </div>
                          <select
                            value={row.imageUrl}
                            onChange={(e) => updateRow(key, { imageUrl: e.target.value })}
                            aria-label={`Photo for ${variantLabel(combo, optionOrder)}`}
                            className={`${inputClass} w-32 pr-7`}
                          >
                            <option value="">Default</option>
                            {images.map((img, i) => (
                              <option key={img.url} value={img.url}>
                                Photo {i + 1}
                              </option>
                            ))}
                          </select>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-muted">
            Blank price = the product&apos;s main price. Total stock across all
            variants: <span className="font-semibold text-foreground">{totalStock}</span>.
            Photos come from the product images above.
          </p>
        </div>
      )}
    </div>
  );
}
