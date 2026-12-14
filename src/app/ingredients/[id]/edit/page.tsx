import { notFound } from "next/navigation";
import { supabase } from "@/lib/supabase";
import type { Ingredient } from "@/lib/ingredients";
import { currencySymbol } from "@/lib/ingredients";
import { getSettings } from "@/lib/settings";
import { updateIngredient } from "../../actions";
import IngredientForm from "@/components/IngredientForm";
import { getLang } from "@/lib/lang";
import { t } from "@/lib/i18n";

export default async function EditIngredientPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const lang = await getLang();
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
