import { notFound } from "next/navigation";
import { connection } from "next/server";
import { createUserClient, isSiteAdmin } from "@/lib/auth";
import { formatMoney } from "@/lib/ingredients";
import { getSettings } from "@/lib/settings";
import { getLang } from "@/lib/lang";
import { ingredientName, sortIngredients, t, unitLabel } from "@/lib/i18n";
import { saveFollowedProduct } from "../refresh-actions";

type Source = {
  ingredient_id: string;
  item_code: string;
  item_name: string | null;
  units_per_item: number;
  enabled: boolean;
  last_item_price: number | null;
};

// Owner-only page: which Shufersal product each ingredient's price follows.
export default async function FollowedProductsPage() {
  await connection();
  if (!(await isSiteAdmin())) notFound();
  const lang = await getLang();
  const tr = t(lang);
  const supabase = await createUserClient();
  const [settings, ing, src] = await Promise.all([
    getSettings(),
    supabase.from("ingredients").select("*"),
    supabase.from("ingredient_price_sources").select("*"),
  ]);
  const sources = new Map<string, Source>(
    ((src.data ?? []) as Source[]).map((s) => [s.ingredient_id, s]),
  );
  const ingredients = sortIngredients(ing.data ?? [], lang);

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-2">{tr.followedProductsTitle}</h1>
      <p className="text-sm text-stone-600 mb-6">{tr.followedProductsHelp}</p>
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-stone-50 text-stone-600">
            <tr>
              <th className="px-4 py-2 font-medium text-start">{tr.nameColumn}</th>
              <th className="px-4 py-2 font-medium text-start">{tr.storeProduct}</th>
              <th className="px-4 py-2 font-medium text-start">{tr.productCode}</th>
              <th className="px-4 py-2 font-medium text-start">{tr.unitsPerProduct}</th>
              <th className="px-4 py-2 font-medium text-start">{tr.followOn}</th>
              <th className="px-4 py-2"></th>
            </tr>
          </thead>
          <tbody>
            {ingredients.map((i) => {
              const s = sources.get(i.id);
              const save = saveFollowedProduct.bind(null, i.id);
              const formId = `f-${i.id}`;
              return (
                <tr key={i.id} className="border-t border-stone-100 align-top">
                  <td className="px-4 py-2">
                    <div className="font-medium">{ingredientName(i, lang)}</div>
                    <div className="text-xs text-stone-600">
                      {formatMoney(i.unit_price_cents, settings.currency)} / {unitLabel(i.unit, lang)}
                    </div>
                  </td>
                  <td className="px-4 py-2 text-stone-600" dir="auto">
                    {s?.item_name ?? tr.noProductYet}
                    {s?.last_item_price != null && (
                      <div className="text-xs">{formatMoney(s.last_item_price, settings.currency)}</div>
                    )}
                  </td>
                  <td className="px-4 py-2">
                    <input form={formId} name="item_code" aria-label={`${tr.productCode}: ${ingredientName(i, lang)}`} defaultValue={s?.item_code ?? ""} className="input w-40" dir="ltr" />
                  </td>
                  <td className="px-4 py-2">
                    <input form={formId} name="units_per_item" aria-label={`${tr.unitsPerProduct}: ${ingredientName(i, lang)}`} defaultValue={s?.units_per_item ?? ""} className="input w-24" dir="ltr" inputMode="decimal" />
                  </td>
                  <td className="px-4 py-2">
                    <input form={formId} type="checkbox" name="enabled" aria-label={`${tr.followOn}: ${ingredientName(i, lang)}`} defaultChecked={s?.enabled ?? true} />
                  </td>
                  <td className="px-4 py-2 text-end">
                    <form id={formId} action={save}>
                      <button type="submit" className="rounded border border-stone-300 bg-white px-2 py-1 text-xs hover:bg-stone-50">
                        {tr.save}
                      </button>
                    </form>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
