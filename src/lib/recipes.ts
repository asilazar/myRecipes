import { t, type Lang } from "./i18n";

export type Recipe = {
  id: string;
  title: string;
  ingredients: string;
  instructions: string;
  servings: number | null;
  cook_time_minutes: number | null;
  tags: string[];
  photo_path: string | null;
  is_favorite: boolean;
  created_at: string;
  updated_at: string;
};

export type RecipeInput = {
  title: string;
  ingredients: string;
  instructions: string;
  servings: number | null;
  cook_time_minutes: number | null;
  tags: string[];
  photo_path: string | null;
  is_favorite: boolean;
};

export function parseTags(raw: string): string[] {
  return raw
    .split(",")
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean);
}

export function formatCookTime(minutes: number | null, lang: Lang = "en"): string | null {
  if (!minutes || minutes <= 0) return null;
  const { minutes: min, hours: hr } = t(lang);
  if (minutes < 60) return `${minutes} ${min}`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? `${h} ${hr}` : `${h} ${hr} ${m} ${min}`;
}
