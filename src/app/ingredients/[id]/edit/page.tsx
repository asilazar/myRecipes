import { notFound } from "next/navigation";
import { supabase } from "@/lib/supabase";
import type { Ingredient } from "@/lib/ingredients";
import { currencySymbol } from "@/lib/ingredients";
import { getSettings } from "@/lib/settings";
import { updateIngredient } from "../../actions";
import IngredientForm from "@/components/IngredientForm";
import { getLang } from "@/lib/lang";
import { t } from "@/lib/i18n";
import { isSiteAdmin } from "@/lib/auth";
import Link from "next/link";

export default async function EditIngredientPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const lang = await getLang();
  if (!(await isSiteAdmin())) {
    return (
      <div className="card mx-auto max-w-md p-6 text-center">
        <p className="text-sm text-stone-700">{t(lang).onlyAdminCanEditPrices}</p>
        <Link href="/ingredients" className="btn-secondary mt-4">
          {t(lang).navIngredients}
        </Link>
      </div>
    );
  }
  const [{ data, error }, settings] = await Promise.all([
    supabase.from("ingredients").select("*").eq("id", id).maybeSingle(),
    getSettings(),
  ]);
  if (error || !data) notFound();
  const ingredient = data as Ingredient;
  const action = updateIngredient.bind(null, ingredient.id);
  return (
    <div>
      <h1 className="text-2xl font-semibold mb-6">{t(lang).editIngredient}</h1>
      <IngredientForm
        action={action}
        initial={ingredient}
        submitLabel={t(lang).saveChanges}
        currencySymbol={currencySymbol(settings.currency)}
        lang={lang}
      />
    </div>
  );
}
