import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { lines, localizeRecipe, stepsOf, stripBullet, type Recipe } from "@/lib/recipes";
import { getLang } from "@/lib/lang";
import { getUnits } from "@/lib/units";
import CookMode from "@/components/CookMode";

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
  return { title: recipe ? localizeRecipe(recipe, lang).title : "myRecipes" };
}

// Cooking mode: one step at a time, with timers for the times written in each step.
export default async function CookPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [recipe, lang, units] = await Promise.all([loadRecipe(id), getLang(), getUnits()]);
  if (!recipe) notFound();
  const loc = localizeRecipe(recipe, lang);
  const steps = stepsOf(loc.instructions);

  return (
    <CookMode
      recipeId={recipe.id}
      title={loc.title}
      steps={steps.map((s) => s.text)}
      sections={steps.map((s) => s.section)}
      ingredientLines={lines(loc.ingredients).map(stripBullet)}
      baseServings={recipe.servings}
      initialUnits={units}
      lang={lang}
    />
  );
}
