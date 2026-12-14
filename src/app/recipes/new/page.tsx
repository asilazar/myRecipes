import { createRecipe } from "@/app/actions";
import RecipeForm from "@/components/RecipeForm";
import { supabase } from "@/lib/supabase";
import type { Ingredient } from "@/lib/ingredients";
import { connection } from "next/server";
import { getLang } from "@/lib/lang";
import { sortIngredients, t } from "@/lib/i18n";

export default async function NewRecipePage() {
  // Read the database on every visit, so changes made outside the site show up.
  await connection();
  const lang = await getLang();
  const { data } = await supabase.from("ingredients").select("*").order("name");
  const ingredients: Ingredient[] = sortIngredients(data ?? [], lang);
  return (
    <div>
      <h1 className="text-2xl font-semibold mb-6">{t(lang).newRecipe}</h1>
      <RecipeForm
        action={createRecipe}
        submitLabel={t(lang).createRecipe}
        ingredients={ingredients}
        lang={lang}
      />
    </div>
  );
}
