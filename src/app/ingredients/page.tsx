import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { formatMoney, type Ingredient } from "@/lib/ingredients";
import { getSettings } from "@/lib/settings";
import { deleteIngredient } from "./actions";
import { isSiteAdmin } from "@/lib/auth";
import { connection } from "next/server";
import { getLang } from "@/lib/lang";
import { ingredientName, sortIngredients, t, unitLabel } from "@/lib/i18n";
import PriceRefreshPanel from "./PriceRefreshPanel";

export default async function IngredientsPage() {
  // Read the database on every visit, so changes made outside the site show up.
  await connection();
  const lang = await getLang();
  const tr = t(lang);
  const [settings, canEdit] = await Promise.all([getSettings(), isSiteAdmin()]);
  const { data, error } = await supabase
    .from("ingredients")
    .select("*")
    .order("name", { ascending: true });
  const ingredients: Ingredient[] = error ? [] : sortIngredients(data ?? [], lang);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold">{tr.ingredientsTitle}</h1>
        {canEdit && (
          <Link
            href="/ingredients/new"
            className="btn-primary"
          >
            {tr.newIngredientButton}
          </Link>
        )}
      </div>

      {canEdit && <PriceRefreshPanel lang={lang} />}

      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800 mb-4">
          {error.message}
        </div>
      )}

      {ingredients.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-stone-300 p-12 text-center text-stone-600">
          {tr.noIngredientsYet}
        </div>
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-stone-50 text-start text-stone-600">
              <tr>
                <th className="px-4 py-2 font-medium text-start">{tr.nameColumn}</th>
                <th className="px-4 py-2 font-medium text-start">{tr.unit}</th>
                <th className="px-4 py-2 font-medium text-end">{tr.pricePerUnit}</th>
                <th className="px-4 py-2"></th>
              </tr>
            </thead>
            <tbody>
              {ingredients.map((i) => {
                const del = async () => {
                  "use server";
                  await deleteIngredient(i.id);
                };
                return (
                  <tr key={i.id} className="border-t border-stone-100">
                    <td className="px-4 py-2">
                      {canEdit ? (
                        <Link
                          href={`/ingredients/${i.id}/edit`}
                          className="font-medium hover:underline"
                        >
                          {ingredientName(i, lang)}
                        </Link>
                      ) : (
                        <span className="font-medium">{ingredientName(i, lang)}</span>
                      )}
                      {lang === "he" && i.name_he && (
                        <span className="text-xs text-stone-600 ms-2" dir="ltr">
                          {i.name}
                        </span>
                      )}
                      {i.notes && (
                        <div className="text-xs text-stone-600" dir="auto">{i.notes}</div>
                      )}
                    </td>
                    <td className="px-4 py-2 text-stone-600">{unitLabel(i.unit, lang)}</td>
                    <td className="px-4 py-2 text-end tabular-nums">
                      {formatMoney(i.unit_price_cents, settings.currency)}
                    </td>
                    <td className="px-4 py-2 text-end">
                      {canEdit && (
                      <div className="flex justify-end gap-2">
                        <Link
                          href={`/ingredients/${i.id}/edit`}
                          className="rounded border border-stone-300 bg-white px-2 py-1 text-xs hover:bg-stone-50"
                        >
                          {tr.edit}
                        </Link>
                        <form action={del}>
                          <button
                            type="submit"
                            className="rounded border border-red-300 bg-white px-2 py-1 text-xs text-red-700 hover:bg-red-50"
                          >
                            {tr.delete}
                          </button>
                        </form>
                      </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
