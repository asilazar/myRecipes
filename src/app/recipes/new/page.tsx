import { createRecipe } from "@/app/actions";
import RecipeForm from "@/components/RecipeForm";

export default function NewRecipePage() {
  return (
    <div>
      <h1 className="text-2xl font-semibold mb-6">New recipe</h1>
      <RecipeForm action={createRecipe} submitLabel="Create recipe" />
    </div>
  );
}
