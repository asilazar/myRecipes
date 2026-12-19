import Link from "next/link";
import Image from "next/image";
import { supabase, photoUrl } from "@/lib/supabase";
import type { Recipe } from "@/lib/recipes";
import { formatCookTime, localizeRecipe, RECIPE_WITH_OWNER } from "@/lib/recipes";
import Avatar from "@/components/Avatar";
import { getLang } from "@/lib/lang";
import { t } from "@/lib/i18n";
import Icon from "@/components/Icon";
import { getSettings } from "@/lib/settings";
import { formatMoney } from "@/lib/ingredients";
import { recipeCost } from "@/lib/cost";
import { getCurrentUser } from "@/lib/auth";
import { getMadeDates } from "@/lib/made";

type SearchParams = { q?: string; fav?: string; tag?: string; auth_error?: string };

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const sp = await searchParams;
  const lang = await getLang();
  const tr = t(lang);
  const q = sp.q?.trim() ?? "";
  const favOnly = sp.fav === "1";
  const tag = sp.tag?.trim() ?? "";

  let query = supabase.from("recipes").select(RECIPE_WITH_OWNER).order("created_at", { ascending: false });
  if (q)
    query = query.or(
      ["title", "ingredients", "instructions", "title_he", "ingredients_he", "instructions_he"]
        .map((col) => `${col}.ilike.%${q}%`)
        .join(",")
    );
  if (favOnly) query = query.eq("is_favorite", true);
  if (tag) {
    // A tag can be in either language.
    const quoted = `"${tag.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;
    query = query.or(`tags.cs.{${quoted}},tags_he.cs.{${quoted}}`);
  }

  const [{ data, error }, tagsRes, itemsRes, settings, user] = await Promise.all([
    query,
    supabase.from("recipes").select("tags, tags_he"),
    supabase
      .from("recipe_ingredients")
      .select("recipe_id, quantity, ingredient:ingredients(unit_price_cents)"),
    getSettings(),
    getCurrentUser(),
  ]);
  const recipes: Recipe[] = error ? [] : ((data ?? []) as unknown as Recipe[]);

  // The recipes the signed-in person has marked "I made this".
  const madeDates = await getMadeDates(user?.id);

  // Costed ingredients of every recipe, for the prices on the cards.
  type CostRow = {
    recipe_id: string;
    quantity: number;
    ingredient: { unit_price_cents: number } | null;
  };
  const itemsByRecipe = new Map<string, CostRow[]>();
  for (const row of (itemsRes.data ?? []) as unknown as CostRow[]) {
    const list = itemsByRecipe.get(row.recipe_id) ?? [];
    list.push(row);
    itemsByRecipe.set(row.recipe_id, list);
  }

  // Every tag in use in the site's language, most used first, for the chips under the search box.
  const tagCounts = new Map<string, number>();
  for (const row of (tagsRes.data ?? []) as { tags: string[] | null; tags_he: string[] | null }[]) {
    const tags = lang === "he" && row.tags_he?.length ? row.tags_he : row.tags?.length ? row.tags : row.tags_he ?? [];
    for (const tg of tags) tagCounts.set(tg, (tagCounts.get(tg) ?? 0) + 1);
  }
  const allTags = [...tagCounts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], lang))
    .map(([tg]) => tg);

  const hrefFor = (nextTag: string) => {
    const p = new URLSearchParams();
    if (q) p.set("q", q);
    if (favOnly) p.set("fav", "1");
    if (nextTag) p.set("tag", nextTag);
    const qs = p.toString();
    return qs ? `/?${qs}` : "/";
  };

  return (
    <div>
      <div className="mb-4 flex items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
            {favOnly ? tr.navFavorites : tr.navRecipes}
          </h1>
          {!error && (
            <p className="mt-0.5 text-sm text-stone-600">{tr.recipeCount(recipes.length)}</p>
          )}
        </div>
      </div>

      <form className="mb-3" action="/" method="get" role="search">
        <label className="relative block">
          <span className="pointer-events-none absolute inset-y-0 start-0 flex items-center ps-4 text-stone-500">
            <Icon name="search" className="h-5 w-5" />
          </span>
          <input
            type="search"
            name="q"
            defaultValue={q}
            placeholder={tr.searchPlaceholder}
            aria-label={tr.search}
            dir="auto"
            className="w-full rounded-full border border-stone-200 bg-white py-3 pe-4 ps-11 text-sm shadow-sm focus:border-transparent focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </label>
        {favOnly && <input type="hidden" name="fav" value="1" />}
        {tag && <input type="hidden" name="tag" value={tag} />}
      </form>

      {allTags.length > 0 && (
        <div className="-mx-4 mb-5 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:px-0">
          <Link
            href={hrefFor("")}
            className={`chip ${!tag ? "bg-brand-600 text-white" : "bg-white text-stone-700 ring-1 ring-stone-200 hover:bg-stone-100"}`}
          >
            {tr.allTags}
          </Link>
          {allTags.map((tg) => (
            <Link
              key={tg}
              href={hrefFor(tg === tag ? "" : tg)}
              dir="auto"
              className={`chip ${tg === tag ? "bg-brand-600 text-white" : "bg-white text-stone-700 ring-1 ring-stone-200 hover:bg-stone-100"}`}
            >
              {tg}
            </Link>
          ))}
        </div>
      )}

      {sp.auth_error && (
        <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          {tr.signInError}
        </div>
      )}

      {error && (
        <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          {tr.errorLoadingRecipes} {error.message}
        </div>
      )}

      {recipes.length === 0 ? (
        <div className="card flex flex-col items-center p-10 text-center">
          <span className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
            <Icon name="chef" className="h-7 w-7" />
          </span>
          <p className="text-stone-600">
            {q || favOnly || tag ? tr.noRecipesMatch : tr.noRecipesYet}
          </p>
          <Link href="/recipes/new" className="btn-primary mt-4">
            {tr.addFirstRecipe}
          </Link>
        </div>
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
          {recipes.map((r) => {
            const time = formatCookTime(r.cook_time_minutes, lang);
            const loc = localizeRecipe(r, lang);
            const cost = recipeCost(
              itemsByRecipe.get(r.id) ?? [],
              r.cook_time_minutes,
              settings.hourly_rate_cents
            );
            const hasCost = cost.totalCents > 0;
            return (
              <li key={r.id}>
                <Link
                  href={`/recipes/${r.id}`}
                  className="card group block overflow-hidden transition-shadow hover:shadow-lg"
                >
                  <div className="relative aspect-square w-full bg-stone-100 sm:aspect-[4/3]">
                    {r.photo_path ? (
                      <Image
                        src={photoUrl(r.photo_path)!}
                        alt={loc.title}
                        fill
                        className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                        sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center gap-1 bg-brand-50 text-brand-600/60">
                        <Icon name="chef" className="h-9 w-9" />
                        <span className="text-xs text-brand-700">{tr.noPhoto}</span>
                      </div>
                    )}
                    {madeDates.has(r.id) && (
                      <span
                        title={tr.madeIt}
                        className="absolute start-2 top-2 inline-flex items-center gap-1 rounded-full bg-emerald-700 px-2 py-1 text-xs font-medium text-white shadow-sm"
                      >
                        <Icon name="check" className="h-3.5 w-3.5" />
                        {tr.madeItShort}
                      </span>
                    )}
                    {r.is_favorite && (
                      <span
                        title={tr.favorite}
                        className="absolute end-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-amber-600 shadow-sm"
                      >
                        <Icon name="star" className="h-4 w-4" filled />
                        <span className="sr-only">{tr.favorite}</span>
                      </span>
                    )}
                  </div>
                  <div className="p-3 sm:p-4">
                    <h2 className="line-clamp-2 font-medium leading-snug sm:text-lg" dir="auto">
                      {loc.title}
                    </h2>
                    {(time || r.servings) && (
                      <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-xs text-stone-600">
                        {time && (
                          <span className="inline-flex items-center gap-1">
                            <Icon name="clock" className="h-3.5 w-3.5" />
                            {time}
                          </span>
                        )}
                        {r.servings && (
                          <span className="inline-flex items-center gap-1">
                            <Icon name="users" className="h-3.5 w-3.5" />
                            {tr.serves(r.servings)}
                          </span>
                        )}
                      </div>
                    )}
                    {hasCost && (
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                        <span className="inline-flex items-center gap-1 font-medium text-stone-700">
                          <Icon name="coin" className="h-3.5 w-3.5 text-brand-600" />
                          {tr.priceTotal} {formatMoney(cost.totalCents, settings.currency)}
                        </span>
                        {cost.ingredientsCents > 0 && cost.laborCents > 0 && (
                          <span className="text-stone-600">
                            {tr.priceIngredients} {formatMoney(cost.ingredientsCents, settings.currency)}
                          </span>
                        )}
                      </div>
                    )}
                    {r.owner?.display_name && (
                      <div className="mt-1.5 flex items-center gap-1.5 text-xs text-stone-600">
                        <Avatar
                          name={r.owner.display_name}
                          url={r.owner.avatar_url}
                          className="h-4 w-4 text-[9px]"
                        />
                        <span className="truncate" dir="auto">
                          {tr.byName(r.owner.display_name)}
                        </span>
                      </div>
                    )}
                    {loc.tags.length > 0 && (
                      <div className="mt-2 hidden flex-wrap gap-1 sm:flex">
                        {loc.tags.slice(0, 3).map((tg) => (
                          <span
                            key={tg}
                            className="rounded-full bg-brand-50 px-2 py-0.5 text-xs text-brand-700"
                            dir="auto"
                          >
                            {tg}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
