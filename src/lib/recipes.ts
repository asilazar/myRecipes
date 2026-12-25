import { t, type Lang } from "./i18n";

export type Recipe = {
  id: string;
  title: string;
  ingredients: string;
  instructions: string;
  title_he: string | null;
  ingredients_he: string | null;
  instructions_he: string | null;
  notes: string | null;
  notes_he: string | null;
  tags_he: string[];
  servings: number | null;
  cook_time_minutes: number | null;
  tags: string[];
  category: string | null;
  photo_path: string | null;
  is_favorite: boolean;
  owner_id: string | null;
  owner?: RecipeOwner | null;
  created_at: string;
  updated_at: string;
};

export type RecipeOwner = { display_name: string | null; avatar_url: string | null };

// Recipe rows together with the name and picture of the person who added them.
export const RECIPE_WITH_OWNER = "*, owner:profiles(display_name, avatar_url)";

// Who may change a recipe: the person who added it. A recipe with no owner yet
// (from before sign-in existed) can be changed by anyone signed in.
export function canEditRecipe(r: { owner_id: string | null }, userId: string | null | undefined): boolean {
  if (!userId) return false;
  return r.owner_id === null || r.owner_id === userId;
}

export type RecipeInput = {
  title: string;
  ingredients: string;
  instructions: string;
  title_he: string | null;
  ingredients_he: string | null;
  instructions_he: string | null;
  notes: string | null;
  notes_he: string | null;
  tags_he: string[];
  servings: number | null;
  cook_time_minutes: number | null;
  tags: string[];
  category: string | null;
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

export type LocalizedRecipe = {
  title: string;
  ingredients: string;
  instructions: string;
  notes: string;
  tags: string[];
};

// A recipe's text in the chosen language. Each field falls back to the other
// language when it has no translation yet.
export function localizeRecipe(r: Recipe, lang: Lang): LocalizedRecipe {
  const he = {
    title: r.title_he?.trim() || "",
    ingredients: r.ingredients_he?.trim() || "",
    instructions: r.instructions_he?.trim() || "",
    notes: r.notes_he?.trim() || "",
    tags: r.tags_he ?? [],
  };
  const en = {
    title: r.title?.trim() || "",
    ingredients: r.ingredients?.trim() || "",
    instructions: r.instructions?.trim() || "",
    notes: r.notes?.trim() || "",
    tags: r.tags ?? [],
  };
  const [main, other] = lang === "he" ? [he, en] : [en, he];
  return {
    title: main.title || other.title,
    ingredients: main.ingredients || other.ingredients,
    instructions: main.instructions || other.instructions,
    notes: main.notes || other.notes,
    tags: main.tags.length > 0 ? main.tags : other.tags,
  };
}

// Free text split into one entry per non-empty line.
export function lines(text: string | null | undefined): string[] {
  return (text ?? "")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
}

// Drop numbering the cook typed ("1.", "2)", "Step 3:", "שלב 4 -"), since the page numbers the steps.
export function stripStepNumber(line: string): string {
  return line.replace(/^(?:(?:step|שלב)\s*)?\d+\s*[.):\-–]?\s+/i, "") || line;
}

// Drop a bullet the cook typed ("-", "*", "•").
export function stripBullet(line: string): string {
  return line.replace(/^[-*•·]\s+/, "") || line;
}

// A line written as "# Sauce" (one to three #) is a section heading, not an
// ingredient or a step. Returns the heading text, or null for an ordinary line.
export function headingOf(line: string): string | null {
  const m = line.match(/^#{1,3}\s+(.+)$/);
  return m ? m[1].trim() : null;
}

export type Step = { text: string; section: string | null };

// The steps of a recipe, without heading lines. Each step knows the heading it sits under.
export function stepsOf(text: string | null | undefined): Step[] {
  const out: Step[] = [];
  let section: string | null = null;
  for (const line of lines(text)) {
    const h = headingOf(line);
    if (h !== null) section = h;
    else out.push({ text: stripStepNumber(line), section });
  }
  return out;
}
