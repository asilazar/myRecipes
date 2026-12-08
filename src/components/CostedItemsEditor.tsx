"use client";

import { useState } from "react";
import type { Ingredient, RecipeIngredient } from "@/lib/ingredients";

type Row = {
  key: string;
  ingredient_id: string;
  quantity: string;
  notes: string;
};

type Props = {
  ingredients: Ingredient[];
  initial?: RecipeIngredient[];
};

let rowSeq = 0;
const nextKey = () => `r${++rowSeq}`;

export default function CostedItemsEditor({ ingredients, initial }: Props) {
  const [rows, setRows] = useState<Row[]>(() =>
    (initial ?? []).map((ri) => ({
      key: nextKey(),
      ingredient_id: ri.ingredient_id,
      quantity: String(ri.quantity),
      notes: ri.notes ?? "",
    }))
  );

  const addRow = () =>
    setRows((rs) => [
      ...rs,
      { key: nextKey(), ingredient_id: ingredients[0]?.id ?? "", quantity: "", notes: "" },
    ]);

  const removeRow = (key: string) =>
    setRows((rs) => rs.filter((r) => r.key !== key));

  const update = (key: string, patch: Partial<Row>) =>
    setRows((rs) => rs.map((r) => (r.key === key ? { ...r, ...patch } : r)));

  if (ingredients.length === 0) {
    return (
      <div className="rounded-md border border-dashed border-neutral-300 p-4 text-sm text-neutral-600">
        You don't have any ingredients yet.{" "}
        <a href="/ingredients/new" className="underline">
          Add one
        </a>{" "}
        to start costing this recipe.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {rows.length === 0 && (
        <p className="text-sm text-neutral-500">
          No costed ingredients. Click + Add to include one.
        </p>
      )}
      {rows.map((row) => {
        const ing = ingredients.find((i) => i.id === row.ingredient_id);
        return (
          <div key={row.key} className="flex flex-wrap items-end gap-2">
            <div className="flex-1 min-w-[180px]">
              <label className="block text-xs text-neutral-500 mb-0.5">Ingredient</label>
              <select
                name="ri_ingredient_id"
                value={row.ingredient_id}
                onChange={(e) => update(row.key, { ingredient_id: e.target.value })}
                className="input"
              >
                {ingredients.map((i) => (
                  <option key={i.id} value={i.id}>
                    {i.name} ({i.unit})
                  </option>
                ))}
              </select>
            </div>
            <div className="w-28">
              <label className="block text-xs text-neutral-500 mb-0.5">
                Qty {ing ? `(${ing.unit})` : ""}
              </label>
              <input
                name="ri_quantity"
                type="number"
                step="0.001"
                min="0"
                value={row.quantity}
                onChange={(e) => update(row.key, { quantity: e.target.value })}
                className="input"
              />
            </div>
            <div className="flex-1 min-w-[140px]">
              <label className="block text-xs text-neutral-500 mb-0.5">Notes</label>
              <input
                name="ri_notes"
                type="text"
                value={row.notes}
                onChange={(e) => update(row.key, { notes: e.target.value })}
                className="input"
                placeholder="optional"
              />
            </div>
            <button
              type="button"
              onClick={() => removeRow(row.key)}
              className="rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm hover:bg-neutral-50"
              aria-label="Remove"
            >
              ✕
            </button>
          </div>
        );
      })}
      <button
        type="button"
        onClick={addRow}
        className="rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm hover:bg-neutral-50"
      >
        + Add ingredient
      </button>
    </div>
  );
}
