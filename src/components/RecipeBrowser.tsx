"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import Icon from "./Icon";
import Avatar from "./Avatar";
import { t, type Lang } from "@/lib/i18n";
import {
  CATEGORIES,
  OTHER_CATEGORY,
  QUICK_FILTERS,
  SORTS,
  isCategory,
  isSort,
  type SortKey,
} from "@/lib/categories";

// What a recipe card needs. The page works this out on the server, so the
// browser only filters and sorts.
export type RecipeCard = {
  id: string;
  title: string;
  photoUrl: string | null;
  category: string | null;
  createdAt: string;
  cookMinutes: number | null;
  timeLabel: string | null;
  servings: number | null;
  totalCents: number;
  perServingCents: number | null;
  totalLabel: string | null;
  ingredientsLabel: string | null;
  isFavorite: boolean;
  made: boolean;
  ownerName: string | null;
  ownerAvatar: string | null;
  // Tags in the site's language, for the card and the tag list.
  tags: string[];
  // Tags in both languages, lower case, for filtering.
  allTags: string[];
  // Title, ingredients, instructions and tags in both languages, lower case.
  search: string;
};

export type BrowserState = {
  q: string;
  cat: string;
  quick: string;
  tag: string;
  sort: SortKey;
};

const SORT_LABEL: Record<SortKey, "sortNewest" | "sortAz" | "sortQuickest" | "sortCheapest"> = {
  newest: "sortNewest",
  az: "sortAz",
  quickest: "sortQuickest",
  cheapest: "sortCheapest",
};

function sortCards(list: RecipeCard[], sort: SortKey, lang: Lang): RecipeCard[] {
  const out = [...list];
  const nullsLast = (a: number | null, b: number | null) =>
    a == null && b == null ? 0 : a == null ? 1 : b == null ? -1 : a - b;
  out.sort((a, b) => {
    switch (sort) {
      case "az":
        return a.title.localeCompare(b.title, lang);
      case "quickest":
        return nullsLast(a.cookMinutes, b.cookMinutes) || a.title.localeCompare(b.title, lang);
      case "cheapest":
        return (
          nullsLast(a.perServingCents || null, b.perServingCents || null) ||
          a.title.localeCompare(b.title, lang)
        );
      default:
        return b.createdAt.localeCompare(a.createdAt);
    }
  });
  return out;
}

export default function RecipeBrowser({
  cards,
  lang,
  initial,
  favOnly,
}: {
  cards: RecipeCard[];
  lang: Lang;
  initial: BrowserState;
  favOnly: boolean;
}) {
  const tr = t(lang);
  const he = lang === "he";
  const [q, setQ] = useState(initial.q);
  const [cat, setCat] = useState(isCategory(initial.cat) || initial.cat === "other" ? initial.cat : "");
  const [quick, setQuick] = useState(initial.quick);
  const [tag, setTag] = useState(initial.tag);
  const [sort, setSort] = useState<SortKey>(isSort(initial.sort) ? initial.sort : "newest");

  // Keep the choices in the address, so going back to the list or refreshing keeps them.
  useEffect(() => {
    const p = new URLSearchParams();
    if (favOnly) p.set("fav", "1");
    if (q.trim()) p.set("q", q.trim());
    if (cat) p.set("cat", cat);
    if (quick) p.set("f", quick);
    if (tag) p.set("tag", tag);
    if (sort !== "newest") p.set("sort", sort);
    const qs = p.toString();
    const next = qs ? `/?${qs}` : "/";
    if (next !== window.location.pathname + window.location.search) {
      window.history.replaceState(null, "", next);
    }
  }, [q, cat, quick, tag, sort, favOnly]);

  const base = useMemo(() => (favOnly ? cards.filter((c) => c.isFavorite) : cards), [cards, favOnly]);

  // Everything except the category, so each category chip can show how many it holds.
  const filtered = useMemo(() => {
    const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const quickTags = QUICK_FILTERS.find((f) => f.key === quick)?.tags ?? [];
    const tagLower = tag.toLowerCase();
    return base.filter(
      (c) =>
        words.every((w) => c.search.includes(w)) &&
        (!quickTags.length || quickTags.some((qt) => c.allTags.includes(qt))) &&
        (!tag || c.allTags.includes(tagLower))
    );
  }, [base, q, quick, tag]);

  const catOf = (c: RecipeCard) => (isCategory(c.category) ? c.category : "other");
  const shown = useMemo(
    () => sortCards(cat ? filtered.filter((c) => catOf(c) === cat) : filtered, sort, lang),
    [filtered, cat, sort, lang]
  );

  const catCounts = useMemo(() => {
    const m = new Map<string, number>();
    for (const c of filtered) m.set(catOf(c), (m.get(catOf(c)) ?? 0) + 1);
    return m;
  }, [filtered]);

  const allTags = useMemo(() => {
    const counts = new Map<string, number>();
    for (const c of base) for (const tg of c.tags) counts.set(tg, (counts.get(tg) ?? 0) + 1);
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], lang))
      .map(([tg]) => tg);
  }, [base, lang]);

  const groups = [...CATEGORIES, OTHER_CATEGORY]
    .map((g) => ({ ...g, items: shown.filter((c) => catOf(c) === g.key) }))
    .filter((g) => g.items.length > 0);
  // Grouped by category when nothing narrows the list; one list otherwise.
  const grouped = !cat && !q.trim() && !quick && !tag;
  const anyFilter = !!(q.trim() || cat || quick || tag);

  const chip = (on: boolean) =>
    `chip whitespace-nowrap ${on ? "bg-brand-600 text-white" : "bg-white text-stone-700 ring-1 ring-stone-200 hover:bg-stone-100"}`;

  const clear = () => {
    setQ("");
    setCat("");
    setQuick("");
    setTag("");
  };

  return (
    <div>
      <div className="mb-4 flex items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
            {favOnly ? tr.navFavorites : tr.navRecipes}
          </h1>
          <p className="mt-0.5 text-sm text-stone-600" aria-live="polite">
            {tr.recipeCount(shown.length)}
          </p>
        </div>
        <label className="flex items-center gap-2 text-sm text-stone-600">
          <span className="hidden sm:inline">{tr.sortBy}</span>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            aria-label={tr.sortBy}
            className="rounded-full border border-stone-200 bg-white py-2 pe-8 ps-3 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
          >
            {SORTS.map((s) => (
              <option key={s} value={s}>
                {tr[SORT_LABEL[s]]}
              </option>
            ))}
          </select>
        </label>
      </div>

      <form className="mb-3" role="search" onSubmit={(e) => e.preventDefault()}>
        <label className="relative block">
          <span className="pointer-events-none absolute inset-y-0 start-0 flex items-center ps-4 text-stone-500">
            <Icon name="search" className="h-5 w-5" />
          </span>
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={tr.searchPlaceholder}
            aria-label={tr.search}
            dir="auto"
            className="w-full rounded-full border border-stone-200 bg-white py-3 pe-4 ps-11 text-sm shadow-sm focus:border-transparent focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </label>
      </form>

      {/* Categories */}
      <div className="-mx-4 mb-2 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:px-0">
        <button type="button" onClick={() => setCat("")} className={chip(!cat)} aria-pressed={!cat}>
          {tr.allCategories}
        </button>
        {[...CATEGORIES, OTHER_CATEGORY]
          .filter((c) => c.key !== "other" || (catCounts.get("other") ?? 0) > 0)
          .map((c) => {
            const on = cat === c.key;
            const n = catCounts.get(c.key) ?? 0;
            return (
              <button
                key={c.key}
                type="button"
                onClick={() => setCat(on ? "" : c.key)}
                className={chip(on)}
                aria-pressed={on}
              >
                {he ? c.he : c.en}
                <span className={`ms-1 text-xs ${on ? "text-white/80" : "text-stone-500"}`}>{n}</span>
              </button>
            );
          })}
      </div>

      {/* Quick filters */}
      <div className="-mx-4 mb-2 flex items-center gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:px-0">
        {QUICK_FILTERS.map((f) => {
          const on = quick === f.key;
          return (
            <button
              key={f.key}
              type="button"
              onClick={() => setQuick(on ? "" : f.key)}
              aria-pressed={on}
              className={`rounded-full px-3 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                on ? "bg-stone-800 text-white" : "bg-stone-100 text-stone-700 hover:bg-stone-200"
              }`}
            >
              {he ? f.he : f.en}
            </button>
          );
        })}
        {anyFilter && (
          <button
            type="button"
            onClick={clear}
            className="whitespace-nowrap px-2 py-1 text-xs text-brand-700 underline underline-offset-2"
          >
            {tr.clearFilters}
          </button>
        )}
      </div>

      {allTags.length > 0 && (
        <details className="mb-5 text-sm" open={!!tag}>
          <summary className="cursor-pointer select-none text-stone-600 hover:text-stone-900">
            {tr.moreTags}
            {tag && <span className="ms-1 font-medium text-brand-700" dir="auto">· {tag}</span>}
          </summary>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {allTags.map((tg) => {
              const on = tg.toLowerCase() === tag.toLowerCase();
              return (
                <button
                  key={tg}
                  type="button"
                  dir="auto"
                  onClick={() => setTag(on ? "" : tg)}
                  aria-pressed={on}
                  className={`rounded-full px-2.5 py-0.5 text-xs ${
                    on ? "bg-brand-600 text-white" : "bg-brand-50 text-brand-700 hover:bg-brand-100"
                  }`}
                >
                  {tg}
                </button>
              );
            })}
          </div>
        </details>
      )}

      {shown.length === 0 ? (
        <div className="card flex flex-col items-center p-10 text-center">
          <span className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
            <Icon name="chef" className="h-7 w-7" />
          </span>
          <p className="text-stone-600">{base.length && (anyFilter || favOnly) ? tr.noRecipesMatch : tr.noRecipesYet}</p>
          {anyFilter ? (
            <button type="button" onClick={clear} className="btn-primary mt-4">
              {tr.clearFilters}
            </button>
          ) : (
            <Link href="/recipes/new" className="btn-primary mt-4">
              {tr.addFirstRecipe}
            </Link>
          )}
        </div>
      ) : grouped ? (
        <div className="space-y-8">
          {groups.map((g) => (
            <section key={g.key} aria-labelledby={`cat-${g.key}`}>
              <h2 id={`cat-${g.key}`} className="mb-3 flex items-baseline gap-2 text-lg font-semibold">
                {he ? g.he : g.en}
                <span className="text-sm font-normal text-stone-500">{g.items.length}</span>
              </h2>
              <CardGrid cards={g.items} lang={lang} priorityFirst={g.key === groups[0].key} />
            </section>
          ))}
        </div>
      ) : (
        <CardGrid cards={shown} lang={lang} priorityFirst />
      )}
    </div>
  );
}

function CardGrid({ cards, lang, priorityFirst }: { cards: RecipeCard[]; lang: Lang; priorityFirst?: boolean }) {
  const tr = t(lang);
  return (
    <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
      {cards.map((r, i) => (
        <li key={r.id}>
          <Link
            href={`/recipes/${r.id}`}
            className="card group block overflow-hidden transition-shadow hover:shadow-lg"
          >
            <div className="relative aspect-square w-full bg-stone-100 sm:aspect-[4/3]">
              {r.photoUrl ? (
                <Image
                  src={r.photoUrl}
                  alt={r.title}
                  fill
                  priority={priorityFirst && i < 4}
                  className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-1 bg-brand-50 text-brand-600/60">
                  <Icon name="chef" className="h-9 w-9" />
                  <span className="text-xs text-brand-700">{tr.noPhoto}</span>
                </div>
              )}
              {r.made && (
                <span
                  title={tr.madeIt}
                  className="absolute start-2 top-2 inline-flex items-center gap-1 rounded-full bg-emerald-700 px-2 py-1 text-xs font-medium text-white shadow-sm"
                >
                  <Icon name="check" className="h-3.5 w-3.5" />
                  {tr.madeItShort}
                </span>
              )}
              {r.isFavorite && (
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
              <h3 className="line-clamp-2 font-medium leading-snug sm:text-lg" dir="auto">
                {r.title}
              </h3>
              {(r.timeLabel || r.servings) && (
                <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-xs text-stone-600">
                  {r.timeLabel && (
                    <span className="inline-flex items-center gap-1">
                      <Icon name="clock" className="h-3.5 w-3.5" />
                      {r.timeLabel}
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
              {r.totalLabel && (
                <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                  <span className="inline-flex items-center gap-1 font-medium text-stone-700">
                    <Icon name="coin" className="h-3.5 w-3.5 text-brand-600" />
                    {tr.priceTotal} {r.totalLabel}
                  </span>
                  {r.ingredientsLabel && (
                    <span className="text-stone-600">
                      {tr.priceIngredients} {r.ingredientsLabel}
                    </span>
                  )}
                </div>
              )}
              {r.ownerName && (
                <div className="mt-1.5 flex items-center gap-1.5 text-xs text-stone-600">
                  <Avatar name={r.ownerName} url={r.ownerAvatar} className="h-4 w-4 text-[9px]" />
                  <span className="truncate" dir="auto">
                    {tr.byName(r.ownerName)}
                  </span>
                </div>
              )}
              {r.tags.length > 0 && (
                <div className="mt-2 hidden flex-wrap gap-1 sm:flex">
                  {r.tags.slice(0, 3).map((tg) => (
                    <span key={tg} className="rounded-full bg-brand-50 px-2 py-0.5 text-xs text-brand-700" dir="auto">
                      {tg}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
