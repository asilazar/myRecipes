"use client";

import { useState } from "react";
import type { Ingredient, RecipeIngredient } from "@/lib/ingredients";
import { ingredientName, t, unitLabel, type Lang } from "@/lib/i18n";

type Row = {
  key: string;
  ingredient_id: string;
  quantity: string;
  notes: string;
  notes_he: string;
};

type Props = {
  ingredients: Ingredient[];
  initial?: RecipeIngredient[];
  lang: Lang;
};

let rowSeq = 0;
const nextKey = () => `r${++rowSeq}`;

export default function CostedItemsEditor({ ingredients, initial, lang }: Props) {
  const tr = t(lang);
  const [rows, setRows] = useState<Row[]>(() =>
    (initial ?? []).map((ri) => ({
      key: nextKey(),
      ingredient_id: ri.ingredient_id,
      quantity: String(ri.quantity),
      notes: ri.notes ?? "",
      notes_he: ri.notes_he ?? "",
    }))
  );

  const addRow = () =>
    setRows((rs) => [
      ...rs,
      { key: nextKey(), ingredient_id: ingredients[0]?.id ?? "", quantity: "", notes: "", notes_he: "" },
    ]);

  const removeRow = (key: string) =>
    setRows((rs) => rs.filter((r) => r.key !== key));

  const update = (key: string, patch: Partial<Row>) =>
    setRows((rs) => rs.map((r) => (r.key === key ? { ...r, ...patch } : r)));

  if (ingredients.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-stone-300 p-4 text-sm text-stone-600">
        {tr.noIngredientsForCosting}{" "}
        <a href="/ingredients/new" className="underline">
          {tr.addOne}
        </a>{" "}
        {tr.toStartCosting}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {rows.length === 0 && (
        <p className="text-sm text-stone-600">
          {tr.noCostedRows}
        </p>
      )}
      {rows.map((row) => {
        const ing = ingredients.find((i) => i.id === row.ingredient_id);
        return (
          <div key={row.key} className="flex flex-wrap items-end gap-2">
            <div className="flex-1 min-w-[180px]">
              <label htmlFor={`${row.key}-ing`} className="block text-xs text-stone-600 mb-0.5">{tr.ingredient}</label>
              <select
                id={`${row.key}-ing`}
                name="ri_ingredient_id"
                value={row.ingredient_id}
                onChange={(e) => update(row.key, { ingredient_id: e.target.value })}
                className="input"
              >
                {ingredients.map((i) => (
                  <option key={i.id} value={i.id}>
                    {ingredientName(i, lang)} ({unitLabel(i.unit, lang)})
                  </option>
                ))}
              </select>
            </div>
            <div className="w-28">
              <label htmlFor={`${row.key}-qty`} className="block text-xs text-stone-600 mb-0.5">
                {tr.qty} {ing ? `(${unitLabel(ing.unit, lang)})` : ""}
              </label>
              <input
                id={`${row.key}-qty`}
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
              <label htmlFor={`${row.key}-notes`} className="block text-xs text-stone-600 mb-0.5">{tr.notes}</label>
              {/* Notes in the site's language are editable; the other language is kept as is. */}
              <input
                type="hidden"
                name={lang === "he" ? "ri_notes" : "ri_notes_he"}
                value={lang === "he" ? row.notes : row.notes_he}
              />
              <input
                id={`${row.key}-notes`}
                name={lang === "he" ? "ri_notes_he" : "ri_notes"}
                type="text"
                value={lang === "he" ? row.notes_he : row.notes}
                onChange={(e) =>
                  update(row.key, lang === "he" ? { notes_he: e.target.value } : { notes: e.target.value })
                }
                className="input"
                dir="auto"
                placeholder={(lang === "he" ? row.notes : row.notes_he) || tr.optional}
              />
            </div>
            <button
              type="button"
              onClick={() => removeRow(row.key)}
              className="btn-secondary"
              aria-label={tr.remove}
            >
              ✕
            </button>
          </div>
        );
      })}
      <button
        type="button"
        onClick={addRow}
        className="btn-secondary"
      >
        {tr.addIngredient}
      </button>
    </div>
  );
}
