import type { Ingredient, RecipeIngredient } from "./ingredients";

export type RecipeCost = {
  ingredientsCents: number;
  laborCents: number;
  totalCents: number;
};

// What a whole recipe costs: its costed ingredients plus my time at my hourly rate.
export function recipeCost(
  items: (Pick<RecipeIngredient, "quantity"> & {
    ingredient: Pick<Ingredient, "unit_price_cents"> | null | undefined;
  })[],
  cookTimeMinutes: number | null,
  hourlyRateCents: number
): RecipeCost {
  const ingredientsCents = items.reduce(
    (sum, it) => sum + Math.round((it.ingredient?.unit_price_cents ?? 0) * Number(it.quantity)),
    0
  );
  const laborCents = cookTimeMinutes
    ? Math.round((cookTimeMinutes / 60) * hourlyRateCents)
    : 0;
  return { ingredientsCents, laborCents, totalCents: ingredientsCents + laborCents };
}
