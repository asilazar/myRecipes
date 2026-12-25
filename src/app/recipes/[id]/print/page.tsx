import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { supabase } from "@/lib/supabase";
import {
  formatCookTime,
  headingOf,
  lines,
  localizeRecipe,
  stepsOf,
  stripBullet,
  type Recipe,
} from "@/lib/recipes";
import { getLang } from "@/lib/lang";
import { getUnits } from "@/lib/units";
import { dirOf, t } from "@/lib/i18n";
import { isUnitSystem, scaleLine } from "@/lib/scale";
import { shoppingList } from "@/lib/shopping";
import PrintSheet from "@/components/PrintSheet";

async function loadRecipe(id: string): Promise<Recipe | null> {
  const { data, error } = await supabase.from("recipes").select("*").eq("id", id).maybeSingle();
  if (error || !data) return null;
  return data as Recipe;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const [recipe, lang] = await Promise.all([loadRecipe(id), getLang()]);
  return {
    title: recipe ? localizeRecipe(recipe, lang).title : "myRecipes",
    robots: { index: false },
  };
}

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

// One A4 page: the recipe, and a shopping list to cut off and take to the store.
export default async function PrintPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const [recipe, lang, savedUnits] = await Promise.all([loadRecipe(id), getLang(), getUnits()]);
  if (!recipe) notFound();
  const tr = t(lang);
  const loc = localizeRecipe(recipe, lang);

  // The same servings and units the cook picked on the recipe page.
  const rawUnits = one(query.units);
  const units = isUnitSystem(rawUnits) ? rawUnits : savedUnits;
  const hasServings = !!recipe.servings && recipe.servings > 0;
  const base = hasServings ? recipe.servings! : 1;
  const asked = Number(one(query.amount));
  const amount = Number.isFinite(asked) && asked > 0 && asked <= 200 ? asked : base;
  const factor = amount / base;

  const ingredientLines = lines(loc.ingredients)
    .map(stripBullet)
    .map((l) => (headingOf(l) !== null ? l : scaleLine(l, factor, units)));
  const steps = stepsOf(loc.instructions);
  const time = formatCookTime(recipe.cook_time_minutes, lang);
  const meta = [
    hasServings ? tr.serves(amount) : amount !== 1 ? `×${amount}` : null,
    time,
  ].filter((m): m is string => !!m);

  return (
    <PrintSheet
      lang={lang}
      dir={dirOf(lang)}
      autoPrint={one(query.auto) === "1"}
      backHref={`/recipes/${recipe.id}`}
      title={loc.title}
      meta={meta}
      ingredientLines={ingredientLines}
      steps={steps}
      notes={lines(loc.notes)}
      shopping={shoppingList(ingredientLines).map((g) => ({
        title: tr.shopSection(g.section),
        items: g.items,
      }))}
      labels={{
        ingredients: tr.ingredients,
        instructions: tr.instructions,
        notes: tr.recipeNotes,
        shoppingList: tr.shoppingList,
        shoppingCut: tr.shoppingCut,
        printPreview: tr.printPreview,
        printNow: tr.printNow,
        printBack: tr.printBack,
        printFitsHint: tr.printFitsHint,
      }}
    />
  );
}
