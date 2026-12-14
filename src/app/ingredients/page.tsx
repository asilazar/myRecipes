import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { formatMoney, type Ingredient } from "@/lib/ingredients";
import { getSettings } from "@/lib/settings";
import { deleteIngredient } from "./actions";
import { connection } from "next/server";

export default async function IngredientsPage() {
  // Read the database on every visit, so changes made outside the site show up.
  await connection();
  const settings = await getSettings();
  const { data, error } = await supabase
    .from("ingredients")
    .select("*")
    .order("name", { ascending: true });
  const ingredients: Ingredient[] = error ? [] : (data ?? []);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold">Ingredients</h1>
        <Link
          href="/ingredients/new"
          className="rounded-md bg-neutral-900 text-white px-4 py-2 text-sm hover:bg-neutral-700"
        >
          + New ingredient
        </Link>
      </div>

      {error && (
        <div className="rounded-md border border-red-300 bg-red-50 p-4 text-sm text-red-800 mb-4">
          {error.message}
        </div>
      )}

      {ingredients.length === 0 ? (
        <div className="rounded-md border border-dashed border-neutral-300 p-12 text-center text-neutral-600">
          No ingredients yet. Add your first one to start costing recipes.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-md border border-neutral-200 bg-white">
          <table className="w-full text-sm">
            <thead className="bg-neutral-50 text-left text-neutral-600">
              <tr>
                <th className="px-4 py-2 font-medium">Name</th>
                <th className="px-4 py-2 font-medium">Unit</th>
                <th className="px-4 py-2 font-medium text-right">Price / unit</th>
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
                  <tr key={i.id} className="border-t border-neutral-100">
                    <td className="px-4 py-2">
                      <Link
                        href={`/ingredients/${i.id}/edit`}
                        className="font-medium hover:underline"
                      >
                        {i.name}
                      </Link>
                      {i.notes && (
                        <div className="text-xs text-neutral-500">{i.notes}</div>
                      )}
                    </td>
                    <td className="px-4 py-2 text-neutral-600">{i.unit}</td>
                    <td className="px-4 py-2 text-right tabular-nums">
                      {formatMoney(i.unit_price_cents, settings.currency)}
                    </td>
                    <td className="px-4 py-2 text-right">
                      <div className="flex justify-end gap-2">
                        <Link
                          href={`/ingredients/${i.id}/edit`}
                          className="rounded border border-neutral-300 bg-white px-2 py-1 text-xs hover:bg-neutral-50"
                        >
                          Edit
                        </Link>
                        <form action={del}>
                          <button
                            type="submit"
                            className="rounded border border-red-300 bg-white px-2 py-1 text-xs text-red-700 hover:bg-red-50"
                          >
                            Delete
                          </button>
                        </form>
                      </div>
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
