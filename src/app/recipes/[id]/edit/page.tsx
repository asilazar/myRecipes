import { notFound } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { canEditRecipe, type Recipe } from "@/lib/recipes";
import { getCurrentUser } from "@/lib/auth";
import SignInPrompt from "@/components/SignInPrompt";
import Link from "next/link";
import type { Ingredient, RecipeIngredient } from "@/lib/ingredients";
import { updateRecipe } from "@/app/actions";
import RecipeForm from "@/components/RecipeForm";
import { getLang } from "@/lib/lang";
import { sortIngredients, t } from "@/lib/i18n";

export default async function EditRecipePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [lang, user] = await Promise.all([getLang(), getCurrentUser()]);
  const tr = t(lang);
  const [recipeRes, ingredientsRes, recipeIngredientsRes] = await Promise.all([
    supabase.from("recipes").select("*").eq("id", id).maybeSingle(),
    supabase.from("ingredients").select("*").order("name"),
    supabase
      .from("recipe_ingredients")
      .select("*")
      .eq("recipe_id", id)
      .order("position"),
  ]);

  if (recipeRes.error || !recipeRes.data) notFound();
  const recipe = recipeRes.data as Recipe;
  if (!user) {
    return (
      <SignInPrompt
        title={tr.signInToEdit}
        help={tr.onlyOwnerCanEdit}
        button={tr.signIn}
        next={`/recipes/${recipe.id}/edit`}
        legal={{ before: tr.signInLegalBefore, terms: tr.signInLegalTerms, and: tr.signInLegalAnd, privacy: tr.signInLegalPrivacy }}
      />
    );
  }
  if (!canEditRecipe(recipe, user.id)) {
    return (
      <div className="card mx-auto max-w-md p-6 text-center">
        <p className="text-sm text-stone-700">{tr.onlyOwnerCanEdit}</p>
        <Link href={`/recipes/${recipe.id}`} className="btn-secondary mt-4">
          {tr.navRecipes}
        </Link>
      </div>
    );
  }
  const ingredients: Ingredient[] = sortIngredients(ingredientsRes.data ?? [], lang);
  const recipeIngredients: RecipeIngredient[] = recipeIngredientsRes.data ?? [];
  const action = updateRecipe.bind(null, recipe.id);

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-6">{tr.editRecipe}</h1>
      <RecipeForm
        action={action}
        initial={recipe}
        initialRecipeIngredients={recipeIngredients}
        ingredients={ingredients}
        submitLabel={tr.saveChanges}
        lang={lang}
      />
    </div>
  );
}
