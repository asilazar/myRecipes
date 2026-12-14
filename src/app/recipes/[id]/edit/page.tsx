import { notFound } from "next/navigation";
import { supabase } from "@/lib/supabase";
import type { Recipe } from "@/lib/recipes";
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
  const lang = await getLang();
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
  const ingredients: Ingredient[] = sortIngredients(ingredientsRes.data ?? [], lang);
  const recipeIngredients: RecipeIngredient[] = recipeIngredientsRes.data ?? [];
  const action = updateRecipe.bind(null, recipe.id);

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-6">{t(lang).editRecipe}</h1>
      <RecipeForm
        action={action}
        initial={recipe}
        initialRecipeIngredients={recipeIngredients}
        ingredients={ingredients}
        submitLabel={t(lang).saveChanges}
        lang={lang}
      />
    </div>
  );
}
