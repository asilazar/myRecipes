import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { supabase, photoUrl } from "@/lib/supabase";
import {
  formatCookTime,
  lines,
  localizeRecipe,
  stepsOf,
  stripBullet,
  canEditRecipe,
  RECIPE_WITH_OWNER,
  type Recipe,
} from "@/lib/recipes";
import { getCurrentUser } from "@/lib/auth";
import Avatar from "@/components/Avatar";
import { deleteRecipe, toggleFavorite, toggleMade } from "@/app/actions";
import { getMadeDates } from "@/lib/made";
import { getSettings } from "@/lib/settings";
import {
  formatMoney,
  type Ingredient,
  type RecipeIngredient,
} from "@/lib/ingredients";
import { getLang } from "@/lib/lang";
import { ingredientName, t, unitLabel } from "@/lib/i18n";
import Icon from "@/components/Icon";
import IngredientsCard from "@/components/IngredientsCard";
import PrintButton from "@/components/PrintButton";
import ScreenOnToggle from "@/components/ScreenOnToggle";
import RecipeNotes from "@/components/RecipeNotes";
import { getUnits } from "@/lib/units";
import { recipeCost } from "@/lib/cost";

export default async function RecipeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [lang, units, user] = await Promise.all([getLang(), getUnits(), getCurrentUser()]);
  const tr = t(lang);
  const [recipeRes, itemsRes, settings, madeDates] = await Promise.all([
    supabase.from("recipes").select(RECIPE_WITH_OWNER).eq("id", id).maybeSingle(),
    supabase
      .from("recipe_ingredients")
      .select("*, ingredient:ingredients(*)")
      .eq("recipe_id", id)
      .order("position"),
    getSettings(),
    getMadeDates(user?.id, [id]),
  ]);

  if (recipeRes.error || !recipeRes.data) notFound();
  const recipe = recipeRes.data as unknown as Recipe;
  const canEdit = canEditRecipe(recipe, user?.id);
  const ownerName = recipe.owner?.display_name?.trim() || null;
  const loc = localizeRecipe(recipe, lang);
  const items = (itemsRes.data ?? []) as (RecipeIngredient & {
    ingredient: Ingredient | null;
  })[];

  const toggle = async () => {
    "use server";
    await toggleFavorite(recipe.id, !recipe.is_favorite);
  };
  const madeAt = madeDates.get(recipe.id) ?? null;
  const madeLabel = madeAt
    ? tr.madeItOn(
        new Intl.DateTimeFormat(lang === "he" ? "he-IL" : "en-GB", {
          day: "numeric",
          month: "short",
          year: new Date(madeAt).getFullYear() === new Date().getFullYear() ? undefined : "numeric",
          timeZone: "Asia/Jerusalem",
        }).format(new Date(madeAt))
      )
    : tr.madeIt;
  const toggleMadeIt = async () => {
    "use server";
    await toggleMade(recipe.id, !madeAt);
  };
  const remove = async () => {
    "use server";
    await deleteRecipe(recipe.id);
  };

  const {
    ingredientsCents: ingredientsTotalCents,
    laborCents,
    totalCents,
  } = recipeCost(items, recipe.cook_time_minutes, settings.hourly_rate_cents);
  const perServingCents =
    recipe.servings && recipe.servings > 0
      ? Math.round(totalCents / recipe.servings)
      : null;
  const hasCosting = items.length > 0 || laborCents > 0;

  const time = formatCookTime(recipe.cook_time_minutes, lang);
  const ingredientLines = lines(loc.ingredients).map(stripBullet);
  const steps = stepsOf(loc.instructions);

  return (
    <article className="mx-auto max-w-5xl">
      <div className="-mx-4 md:mx-0">
        {recipe.photo_path ? (
          <div className="relative aspect-[4/3] w-full overflow-hidden bg-stone-100 md:aspect-[21/9] md:rounded-3xl">
            <Image
              src={photoUrl(recipe.photo_path)!}
              alt={loc.title}
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 1024px"
              priority
            />
          </div>
        ) : (
          <div className="flex aspect-[3/1] w-full items-center justify-center bg-brand-50 text-brand-600/50 md:rounded-3xl">
            <Icon name="chef" className="h-12 w-12" />
          </div>
        )}
      </div>

      <div className="relative z-10 -mt-6 rounded-t-3xl bg-cream pt-5 md:mt-6 md:rounded-none md:pt-0">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <h1 className="text-2xl font-semibold leading-tight tracking-tight md:text-4xl" dir="auto">
            {loc.title}
          </h1>
          {canEdit ? (
          <div className="flex shrink-0 items-center gap-2">
            <form action={toggle}>
              <button
                type="submit"
                title={recipe.is_favorite ? tr.removeFromFavorites : tr.addToFavorites}
                aria-label={recipe.is_favorite ? tr.removeFromFavorites : tr.addToFavorites}
                className={`flex h-10 w-10 items-center justify-center rounded-full ring-1 transition-colors ${
                  recipe.is_favorite
                    ? "bg-amber-50 text-amber-600 ring-amber-300"
                    : "bg-white text-stone-600 ring-stone-200 hover:bg-stone-50"
                }`}
              >
                <Icon name="star" className="h-5 w-5" filled={recipe.is_favorite} />
              </button>
            </form>
            <Link href={`/recipes/${recipe.id}/edit`} className="btn-secondary">
              <Icon name="edit" className="h-4 w-4" />
              {tr.edit}
            </Link>
            <form action={remove}>
              <button
                type="submit"
                title={tr.delete}
                aria-label={tr.delete}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-red-600 ring-1 ring-red-200 hover:bg-red-50"
              >
                <Icon name="trash" className="h-5 w-5" />
              </button>
            </form>
          </div>
          ) : !user ? (
            <a
              href={`/auth/login?next=${encodeURIComponent(`/recipes/${recipe.id}`)}`}
              className="btn-secondary shrink-0 self-start"
            >
              <Icon name="edit" className="h-4 w-4" />
              {tr.signInToEdit}
            </a>
          ) : null}
        </div>

        {ownerName && (
          <p className="mt-3 flex items-center gap-2 text-sm text-stone-600">
            <Avatar name={ownerName} url={recipe.owner?.avatar_url} className="h-6 w-6 text-xs" />
            <span dir="auto">{tr.addedBy(ownerName)}</span>
          </p>
        )}

        <div className="mt-4 flex flex-wrap gap-2">
          {user && (
            <form action={toggleMadeIt}>
              <button
                type="submit"
                title={madeAt ? tr.unmarkMade : tr.markMade}
                aria-pressed={!!madeAt}
                className={`chip gap-1.5 transition-colors ${
                  madeAt
                    ? "bg-emerald-700 text-white hover:bg-emerald-800"
                    : "bg-white text-stone-700 ring-1 ring-stone-300 hover:bg-emerald-50 hover:text-emerald-700 hover:ring-emerald-300"
                }`}
              >
                <Icon name={madeAt ? "check" : "circleCheck"} className="h-4 w-4" />
                {madeLabel}
              </button>
            </form>
          )}
          {time && (
            <span className="chip gap-1.5 bg-white ring-1 ring-stone-200">
              <Icon name="clock" className="h-4 w-4 text-brand-600" />
              {time}
            </span>
          )}
          {recipe.servings && (
            <span className="chip gap-1.5 bg-white ring-1 ring-stone-200">
              <Icon name="users" className="h-4 w-4 text-brand-600" />
              {tr.serves(recipe.servings)}
            </span>
          )}
          {perServingCents !== null && hasCosting && (
            <span className="chip gap-1.5 bg-white ring-1 ring-stone-200">
              <Icon name="coin" className="h-4 w-4 text-brand-600" />
              {formatMoney(perServingCents, settings.currency)} {tr.perServing}
            </span>
          )}
          {loc.tags.map((tg) => (
            <Link
              key={tg}
              href={`/?tag=${encodeURIComponent(tg)}`}
              className="chip bg-brand-50 text-brand-700 hover:bg-brand-100"
              dir="auto"
            >
              {tg}
            </Link>
          ))}
        </div>

        <div className="mt-5 flex flex-col gap-2 md:flex-row md:items-center md:gap-3">
          {steps.length > 0 && (
            <Link
              href={`/recipes/${recipe.id}/cook`}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-brand-600 px-5 py-3.5 text-base font-medium text-white shadow-sm hover:bg-brand-700 md:inline-flex md:w-auto md:rounded-full md:py-3"
            >
              <Icon name="play" className="h-4 w-4" filled />
              {tr.startCooking}
            </Link>
          )}
          <PrintButton
            recipeId={recipe.id}
            baseAmount={recipe.servings && recipe.servings > 0 ? recipe.servings : 1}
            initialUnits={units}
            label={tr.print}
            title={tr.printRecipe}
            className="flex w-full items-center justify-center gap-2 rounded-2xl border border-stone-300 bg-white px-5 py-3 text-base font-medium text-stone-800 hover:bg-stone-50 md:inline-flex md:w-auto md:rounded-full md:py-2.5 md:text-sm"
          />
          <ScreenOnToggle
            labels={{
              screenOn: tr.screenOn,
              screenOnHelp: tr.screenOnHelp,
              screenOnActive: tr.screenOnActive,
              screenOnUnsupported: tr.screenOnUnsupported,
              screenOnFailed: tr.screenOnFailed,
            }}
          />
        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] md:gap-8">
          <IngredientsCard
            lines={ingredientLines}
            baseServings={recipe.servings}
            initialUnits={units}
            labels={{
              ingredients: tr.ingredients,
              servingsLabel: tr.servingsLabel,
              amountLabel: tr.amountLabel,
              fewer: tr.fewer,
              more: tr.more,
              reset: tr.reset,
              unitsLabel: tr.unitsLabel,
              unitOriginal: tr.unitOriginal,
              unitMetric: tr.unitMetric,
              unitUs: tr.unitUs,
              cupsApprox: tr.cupsApprox,
              stepsNotScaled: tr.stepsNotScaled,
            }}
          />

          <section>
            <h2 className="mb-3 text-lg font-semibold">{tr.instructions}</h2>
            {steps.length > 0 ? (
              <ol className="space-y-4">
                {steps.map((step, n) => (
                  <li key={n}>
                    {step.section && step.section !== steps[n - 1]?.section && (
                      <h3 className="mb-3 pt-2 font-semibold text-brand-700" dir="auto">
                        {step.section}
                      </h3>
                    )}
                    <div className="flex gap-3">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-600 text-sm font-medium text-white tabular-nums">
                        {n + 1}
                      </span>
                      <p className="pt-0.5 text-[15px] leading-relaxed" dir="auto">
                        {step.text}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-sm text-stone-600">—</p>
            )}
          </section>
        </div>

        {loc.notes && <RecipeNotes text={loc.notes} title={tr.recipeNotes} />}

        {hasCosting && (
          <details className="card group mt-6 p-5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3">
              <span className="text-lg font-semibold">{tr.costBreakdown}</span>
              <span className="flex items-center gap-2 text-sm text-stone-600">
                <span className="tabular-nums">{formatMoney(totalCents, settings.currency)}</span>
                <Icon name="chevronDown" className="h-5 w-5 transition-transform group-open:rotate-180" />
              </span>
            </summary>
            <div className="mt-4">
              {items.length > 0 && (
                <div className="-mx-5 mb-3 overflow-x-auto px-5">
                  <table className="w-full min-w-[28rem] text-sm">
                    <thead className="text-stone-600">
                      <tr>
                        <th className="pb-2 text-start font-medium">{tr.ingredient}</th>
                        <th className="pb-2 text-end font-medium">{tr.qty}</th>
                        <th className="pb-2 text-end font-medium">{tr.unitPrice}</th>
                        <th className="pb-2 text-end font-medium">{tr.lineTotal}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {items.map((it) => {
                        const unit = it.ingredient?.unit_price_cents ?? 0;
                        const lineCents = Math.round(unit * Number(it.quantity));
                        return (
                          <tr key={it.id} className="border-t border-stone-100">
                            <td className="py-1.5">
                              {it.ingredient ? ingredientName(it.ingredient, lang) : tr.deleted}
                              {(lang === "he" ? it.notes_he || it.notes : it.notes || it.notes_he) && (
                                <span className="ms-2 text-xs text-stone-600" dir="auto">
                                  {lang === "he" ? it.notes_he || it.notes : it.notes || it.notes_he}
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
                </div>
              )}
              <dl className="space-y-1 border-t border-stone-200 pt-3 text-sm">
                <div className="flex justify-between">
                  <dt className="text-stone-600">{tr.ingredients}</dt>
                  <dd className="tabular-nums">
                    {formatMoney(ingredientsTotalCents, settings.currency)}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-stone-600">
                    {tr.myTime}{" "}
                    {recipe.cook_time_minutes
                      ? tr.myTimeDetail(
                          recipe.cook_time_minutes,
                          formatMoney(settings.hourly_rate_cents, settings.currency)
                        )
                      : ""}
                  </dt>
                  <dd className="tabular-nums">{formatMoney(laborCents, settings.currency)}</dd>
                </div>
                <div className="mt-2 flex justify-between border-t border-stone-200 pt-2 font-semibold">
                  <dt>{tr.total}</dt>
                  <dd className="tabular-nums">{formatMoney(totalCents, settings.currency)}</dd>
                </div>
                {perServingCents !== null && (
                  <div className="flex justify-between text-stone-600">
                    <dt>{tr.perServing}</dt>
                    <dd className="tabular-nums">
                      {formatMoney(perServingCents, settings.currency)}
                    </dd>
                  </div>
                )}
              </dl>
            </div>
          </details>
        )}
      </div>
    </article>
  );
}
