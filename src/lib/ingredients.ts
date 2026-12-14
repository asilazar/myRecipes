export type Ingredient = {
  id: string;
  name: string;
  name_he: string | null;
  unit: string;
  unit_price_cents: number;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export type RecipeIngredient = {
  id: string;
  recipe_id: string;
  ingredient_id: string;
  quantity: number;
  notes: string | null;
  notes_he: string | null;
  position: number;
  ingredient?: Ingredient;
};

export const UNIT_OPTIONS = [
  "g", "kg", "ml", "l", "each", "tsp", "tbsp", "cup", "oz", "lb",
] as const;

export function formatMoney(cents: number, currency: string): string {
  const amount = (cents / 100).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const symbol = currencySymbol(currency);
  return `${symbol}${amount}`;
}

export function currencySymbol(currency: string): string {
  switch (currency.toUpperCase()) {
    case "ILS": return "₪";
    case "USD": return "$";
    case "EUR": return "€";
    case "GBP": return "£";
    default: return `${currency} `;
  }
}

export function parseCents(raw: string | null | undefined): number {
  if (!raw) return 0;
  const n = parseFloat(String(raw).replace(",", "."));
  if (!Number.isFinite(n)) return 0;
  return Math.round(n * 100);
}

export function parseQuantity(raw: string | null | undefined): number {
  if (!raw) return 0;
  const n = parseFloat(String(raw).replace(",", "."));
  return Number.isFinite(n) && n >= 0 ? n : 0;
}
