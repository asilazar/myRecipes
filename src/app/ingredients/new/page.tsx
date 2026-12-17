import IngredientForm from "@/components/IngredientForm";
import { createIngredient } from "../actions";
import { getSettings } from "@/lib/settings";
import { currencySymbol } from "@/lib/ingredients";
import { connection } from "next/server";
import { getLang } from "@/lib/lang";
import { t } from "@/lib/i18n";
import { isSiteAdmin } from "@/lib/auth";
import Link from "next/link";

export default async function NewIngredientPage() {
  // Read the database on every visit, so changes made outside the site show up.
  await connection();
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
  const settings = await getSettings();
  return (
    <div>
      <h1 className="text-2xl font-semibold mb-6">{t(lang).newIngredient}</h1>
      <IngredientForm
        action={createIngredient}
        submitLabel={t(lang).createIngredient}
        currencySymbol={currencySymbol(settings.currency)}
        lang={lang}
      />
    </div>
  );
}
