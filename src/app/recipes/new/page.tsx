import { createRecipe } from "@/app/actions";
import RecipeForm from "@/components/RecipeForm";
import { supabase } from "@/lib/supabase";
import type { Ingredient } from "@/lib/ingredients";

export default async function NewRecipePage() {
  const { data } = await supabase.from("ingredients").select("*").order("name");
  const ingredients: Ingredient[] = data ?? [];
  return (
    <div>
      <h1 className="text-2xl font-semibold mb-6">New recipe</h1>
      <RecipeForm
        action={createRecipe}
        submitLabel="Create recipe"
        ingredients={ingredients}
      />
    </div>
  );
}
