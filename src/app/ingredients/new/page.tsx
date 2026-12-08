import IngredientForm from "@/components/IngredientForm";
import { createIngredient } from "../actions";
import { getSettings } from "@/lib/settings";
import { currencySymbol } from "@/lib/ingredients";

export default async function NewIngredientPage() {
  const settings = await getSettings();
  return (
    <div>
      <h1 className="text-2xl font-semibold mb-6">New ingredient</h1>
      <IngredientForm
        action={createIngredient}
        submitLabel="Create ingredient"
        currencySymbol={currencySymbol(settings.currency)}
      />
    </div>
  );
}
