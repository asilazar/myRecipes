import { notFound } from "next/navigation";
import { supabase } from "@/lib/supabase";
import type { Recipe } from "@/lib/recipes";
import { updateRecipe } from "@/app/actions";
import RecipeForm from "@/components/RecipeForm";

export default async function EditRecipePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { data, error } = await supabase
    .from("recipes")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error || !data) notFound();

  const recipe = data as Recipe;
  const action = updateRecipe.bind(null, recipe.id);

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-6">Edit recipe</h1>
      <RecipeForm action={action} initial={recipe} submitLabel="Save changes" />
    </div>
  );
}
