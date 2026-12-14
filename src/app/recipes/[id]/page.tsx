import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { supabase, photoUrl } from "@/lib/supabase";
import { formatCookTime, type Recipe } from "@/lib/recipes";
import { deleteRecipe, toggleFavorite } from "@/app/actions";
import { getSettings } from "@/lib/settings";
import {
  formatMoney,
  type Ingredient,
  type RecipeIngredient,
} from "@/lib/ingredients";
import { getLang } from "@/lib/lang";
import { ingredientName, t, unitLabel } from "@/lib/i18n";

export default async function RecipeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const lang = await getLang();
  const tr = t(lang);
  const [recipeRes, itemsRes, settings] = await Promise.all([
    supabase.from("recipes").select("*").eq("id", id).maybeSingle(),
    supabase
      .from("recipe_ingredients")
      .select("*, ingredient:ingredients(*)")
      .eq("recipe_id", id)
      .order("position"),
    getSettings(),
  ]);

  if (recipeRes.error || !recipeRes.data) notFound();
  const recipe = recipeRes.data as Recipe;
  const items = (itemsRes.data ?? []) as (RecipeIngredient & {
    ingredient: Ingredient | null;
  })[];

  const toggle = async () => {
    "use server";
    await toggleFavorite(recipe.id, !recipe.is_favorite);
  };
  const remove = async () => {
    "use server";
    await deleteRecipe(recipe.id);
  };

  const ingredientsTotalCents = items.reduce((sum, it) => {
    const unit = it.ingredient?.unit_price_cents ?? 0;
    return sum + Math.round(unit * Number(it.quantity));
  }, 0);
  const laborCents = recipe.cook_time_minutes
    ? Math.round((recipe.cook_time_minutes / 60) * settings.hourly_rate_cents)
    : 0;
  const totalCents = ingredientsTotalCents + laborCents;
  const perServingCents =
    recipe.servings && recipe.servings > 0
      ? Math.round(totalCents / recipe.servings)
      : null;
  const hasCosting = items.length > 0 || laborCents > 0;

  return (
    <article className="max-w-3xl">
      <div className="flex items-start justify-between gap-4 mb-4">
        <h1 className="text-3xl font-semibold tracking-tight" dir="auto">{recipe.title}</h1>
        <div className="flex items-center gap-2 shrink-0">
          <form action={toggle}>
            <button
              type="submit"
              className="rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-sm hover:bg-neutral-50"
              title={recipe.is_favorite ? tr.removeFromFavorites : tr.addToFavorites}
            >
              {recipe.is_favorite ? tr.favoriteOn : tr.favoriteOff}
            </button>
          </form>
          <Link
            href={`/recipes/${recipe.id}/edit`}
            className="rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-sm hover:bg-neutral-50"
          >
            {tr.edit}
          </Link>
          <form action={remove}>
            <button
              type="submit"
              className="rounded-md border border-red-300 bg-white px-3 py-1.5 text-sm text-red-700 hover:bg-red-50"
            >
              {tr.delete}
            </button>
          </form>
        </div>
      </div>

      <div className="mb-6 flex flex-wrap items-center gap-3 text-sm text-neutral-600">
        {formatCookTime(recipe.cook_time_minutes, lang) && (
          <span>⏱ {formatCookTime(recipe.cook_time_minutes, lang)}</span>
        )}
        {recipe.servings && <span>🍽 {tr.serves(recipe.servings)}</span>}
        {recipe.tags.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {recipe.tags.map((t) => (
              <Link
                key={t}
                href={`/?tag=${encodeURIComponent(t)}`}
                className="text-xs px-2 py-0.5 rounded-full bg-neutral-100 text-neutral-700 hover:bg-neutral-200"
                dir="auto"
              >
                {t}
              </Link>
            ))}
          </div>
        )}
      </div>

      {recipe.photo_path && (
        <div className="relative w-full aspect-[16/9] mb-8 rounded-lg overflow-hidden bg-neutral-100">
          <Image
            src={photoUrl(recipe.photo_path)!}
            alt={recipe.title}
            fill
            className="object-cover"
            sizes="(max-width: 1024px) 100vw, 768px"
            priority
          />
        </div>
      )}

      {hasCosting && (
        <section className="mb-8 rounded-lg border border-neutral-200 bg-white p-5">
          <h2 className="text-lg font-semibold mb-3">{tr.costBreakdown}</h2>
          {items.length > 0 && (
            <table className="w-full text-sm mb-3">
              <thead className="text-start text-neutral-500">
                <tr>
                  <th className="pb-2 font-medium text-start">{tr.ingredient}</th>
                  <th className="pb-2 font-medium text-end">{tr.qty}</th>
                  <th className="pb-2 font-medium text-end">{tr.unitPrice}</th>
                  <th className="pb-2 font-medium text-end">{tr.lineTotal}</th>
                </tr>
              </thead>
              <tbody>
                {items.map((it) => {
                  const unit = it.ingredient?.unit_price_cents ?? 0;
                  const lineCents = Math.round(unit * Number(it.quantity));
                  return (
                    <tr key={it.id} className="border-t border-neutral-100">
                      <td className="py-1.5">
                        {it.ingredient ? ingredientName(it.ingredient, lang) : tr.deleted}
                        {it.notes && (
                          <span className="text-xs text-neutral-500 ms-2" dir="auto">
                            {it.notes}
                          </span>
                        )}
                      </td>
                      <td className="py-1.5 text-end tabular-nums">
                        {Number(it.quantity)} {unitLabel(it.ingredient?.unit, lang)}
                      </td>
                      <td className="py-1.5 text-end tabular-nums">
                        {formatMoney(unit, settings.currency)}
                      </td>
                      <td className="py-1.5 text-end tabular-nums">
                        {formatMoney(lineCents, settings.currency)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
          <dl className="space-y-1 text-sm border-t border-neutral-200 pt-3">
            <div className="flex justify-between">
              <dt className="text-neutral-600">{tr.ingredients}</dt>
              <dd className="tabular-nums">
                {formatMoney(ingredientsTotalCents, settings.currency)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-neutral-600">
                {tr.myTime}{" "}
                {recipe.cook_time_minutes
                  ? tr.myTimeDetail(
                      recipe.cook_time_minutes,
                      formatMoney(settings.hourly_rate_cents, settings.currency)
                    )
                  : ""}
              </dt>
              <dd className="tabular-nums">
                {formatMoney(laborCents, settings.currency)}
              </dd>
            </div>
            <div className="flex justify-between font-semibold border-t border-neutral-200 pt-2 mt-2">
              <dt>{tr.total}</dt>
              <dd className="tabular-nums">
                {formatMoney(totalCents, settings.currency)}
              </dd>
            </div>
            {perServingCents !== null && (
              <div className="flex justify-between text-neutral-600">
                <dt>{tr.perServing}</dt>
                <dd className="tabular-nums">
                  {formatMoney(perServingCents, settings.currency)}
                </dd>
              </div>
            )}
          </dl>
        </section>
      )}

      <div className="grid md:grid-cols-[1fr_2fr] gap-8">
        <section>
          <h2 className="text-lg font-semibold mb-3">{tr.ingredients}</h2>
          <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed" dir="auto">
            {recipe.ingredients || "—"}
          </pre>
        </section>
        <section>
          <h2 className="text-lg font-semibold mb-3">{tr.instructions}</h2>
          <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed" dir="auto">
            {recipe.instructions || "—"}
          </pre>
        </section>
      </div>
    </article>
  );
}
