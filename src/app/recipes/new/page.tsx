import { createRecipe } from "@/app/actions";
import RecipeForm from "@/components/RecipeForm";
import { supabase } from "@/lib/supabase";
import type { Ingredient } from "@/lib/ingredients";
import { connection } from "next/server";
import { getLang } from "@/lib/lang";
import { sortIngredients, t } from "@/lib/i18n";
import { getCurrentUser } from "@/lib/auth";
import SignInPrompt from "@/components/SignInPrompt";

export default async function NewRecipePage() {
  // Read the database on every visit, so changes made outside the site show up.
  await connection();
  const [lang, user] = await Promise.all([getLang(), getCurrentUser()]);
  if (!user) {
    const tr = t(lang);
    return (
      <SignInPrompt title={tr.signInToAdd} help={tr.signInToAddHelp} button={tr.signIn} next="/recipes/new"
        legal={{ before: tr.signInLegalBefore, terms: tr.signInLegalTerms, and: tr.signInLegalAnd, privacy: tr.signInLegalPrivacy }}
      />
    );
  }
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
