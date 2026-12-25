import type { Lang } from "./i18n";

// One category per recipe (recipes.category). The order here is the order
// the groups show on the recipes page.
export const CATEGORIES = [
  { key: "main", he: "עיקריות", en: "Mains" },
  { key: "soup", he: "מרקים", en: "Soups" },
  { key: "sides", he: "תוספות, רטבים וממרחים", en: "Sides, sauces and spreads" },
  { key: "savory_baking", he: "מאפים מלוחים", en: "Savory baking" },
  { key: "sweet_baking", he: "עוגות ומאפים מתוקים", en: "Cakes and sweet baking" },
  { key: "breakfast_drinks", he: "ארוחת בוקר ומשקאות", en: "Breakfast and drinks" },
] as const;

export type CategoryKey = (typeof CATEGORIES)[number]["key"];

export const OTHER_CATEGORY = { key: "other", he: "אחר", en: "Other" } as const;

export function isCategory(v: unknown): v is CategoryKey {
  return CATEGORIES.some((c) => c.key === v);
}

export function categoryLabel(key: string | null | undefined, lang: Lang): string {
  const c = CATEGORIES.find((c) => c.key === key) ?? OTHER_CATEGORY;
  return lang === "he" ? c.he : c.en;
}

// Quick filters under the categories. A recipe matches when one of its tags
// (in either language) is in the list.
export const QUICK_FILTERS = [
  { key: "chicken", he: "עוף", en: "Chicken", tags: ["chicken", "עוף"] },
  { key: "beef", he: "בקר", en: "Beef", tags: ["beef", "בקר"] },
  {
    key: "veg",
    he: "צמחוני",
    en: "Vegetarian",
    tags: ["vegetarian", "vegan", "צמחוני", "טבעוני"],
  },
  {
    key: "nosugar",
    he: "ללא סוכר",
    en: "No sugar",
    tags: ["no sugar", "no added sugar", "ללא סוכר", "ללא תוספת סוכר"],
  },
  { key: "kids", he: "לילדים", en: "Kids", tags: ["kids", "ילדים"] },
  { key: "campfire", he: "קמפינג", en: "Campfire", tags: ["campfire", "potjie", "קמפינג", "פויקה"] },
] as const;

export type QuickFilterKey = (typeof QUICK_FILTERS)[number]["key"];

export const SORTS = ["newest", "az", "quickest", "cheapest"] as const;
export type SortKey = (typeof SORTS)[number];

export function isSort(v: unknown): v is SortKey {
  return SORTS.includes(v as SortKey);
}
