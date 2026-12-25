import { supabase, photoUrl } from "@/lib/supabase";
import { formatCookTime } from "@/lib/recipes";
import { getLang } from "@/lib/lang";
import { t } from "@/lib/i18n";
import { getSettings } from "@/lib/settings";
import { formatMoney } from "@/lib/ingredients";
import { recipeCost } from "@/lib/cost";
import { getCurrentUser } from "@/lib/auth";
import { getMadeDates } from "@/lib/made";
import { isSort } from "@/lib/categories";
import RecipeBrowser, { type RecipeCard } from "@/components/RecipeBrowser";

type SearchParams = {
  q?: string;
  fav?: string;
  tag?: string;
  cat?: string;
  f?: string;
  sort?: string;
  auth_error?: string;
};

// Only the columns the cards and the search need.
const CARD_COLUMNS =
  "id, title, title_he, ingredients, ingredients_he, instructions, instructions_he, tags, tags_he, category, servings, cook_time_minutes, photo_path, is_favorite, created_at, owner:profiles(display_name, avatar_url)";

type Row = {
  id: string;
  title: string;
  title_he: string | null;
  ingredients: string | null;
  ingredients_he: string | null;
  instructions: string | null;
  instructions_he: string | null;
  tags: string[] | null;
  tags_he: string[] | null;
  category: string | null;
  servings: number | null;
  cook_time_minutes: number | null;
  photo_path: string | null;
  is_favorite: boolean;
  created_at: string;
  owner: { display_name: string | null; avatar_url: string | null } | null;
};

type CostRow = {
  recipe_id: string;
  quantity: number;
  ingredient: { unit_price_cents: number } | null;
};

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const sp = await searchParams;
  // Both are quick: the language is a cookie, and the visitor is read from their token.
  const [lang, user] = await Promise.all([getLang(), getCurrentUser()]);
  const tr = t(lang);

  // Everything the page needs, asked for at the same time.
  const [{ data, error }, itemsRes, settings, madeDates] = await Promise.all([
    supabase.from("recipes").select(CARD_COLUMNS).order("created_at", { ascending: false }),
    supabase
      .from("recipe_ingredients")
      .select("recipe_id, quantity, ingredient:ingredients(unit_price_cents)"),
    getSettings(),
    getMadeDates(user?.id),
  ]);
  const rows: Row[] = error ? [] : ((data ?? []) as unknown as Row[]);

  const itemsByRecipe = new Map<string, CostRow[]>();
  for (const row of (itemsRes.data ?? []) as unknown as CostRow[]) {
    const list = itemsByRecipe.get(row.recipe_id) ?? [];
    list.push(row);
    itemsByRecipe.set(row.recipe_id, list);
  }

  const he = lang === "he";
  const pick = (main: string | null | undefined, other: string | null | undefined) =>
    main?.trim() || other?.trim() || "";

  const cards: RecipeCard[] = rows.map((r) => {
    const cost = recipeCost(itemsByRecipe.get(r.id) ?? [], r.cook_time_minutes, settings.hourly_rate_cents);
    const hasCost = cost.totalCents > 0;
    const tagsHe = r.tags_he ?? [];
    const tagsEn = r.tags ?? [];
    const tags = he ? (tagsHe.length ? tagsHe : tagsEn) : tagsEn.length ? tagsEn : tagsHe;
    const allTags = [...new Set([...tagsEn, ...tagsHe].map((x) => x.toLowerCase()))];
    return {
      id: r.id,
      title: he ? pick(r.title_he, r.title) : pick(r.title, r.title_he),
      photoUrl: photoUrl(r.photo_path),
      category: r.category,
      createdAt: r.created_at,
      cookMinutes: r.cook_time_minutes && r.cook_time_minutes > 0 ? r.cook_time_minutes : null,
      timeLabel: formatCookTime(r.cook_time_minutes, lang),
      servings: r.servings,
      totalCents: cost.totalCents,
      perServingCents:
        hasCost && r.servings && r.servings > 0 ? Math.round(cost.totalCents / r.servings) : null,
      totalLabel: hasCost ? formatMoney(cost.totalCents, settings.currency) : null,
      ingredientsLabel:
        hasCost && cost.ingredientsCents > 0 && cost.laborCents > 0
          ? formatMoney(cost.ingredientsCents, settings.currency)
          : null,
      isFavorite: r.is_favorite,
      made: madeDates.has(r.id),
      ownerName: r.owner?.display_name?.trim() || null,
      ownerAvatar: r.owner?.avatar_url ?? null,
      tags,
      allTags,
      search: [
        r.title,
        r.title_he,
        r.ingredients,
        r.ingredients_he,
        r.instructions,
        r.instructions_he,
        ...allTags,
      ]
        .filter(Boolean)
        .join("\n")
        .toLowerCase(),
    };
  });

  const sort = sp.sort?.trim();
  const initial = {
    q: sp.q?.trim() ?? "",
    cat: sp.cat?.trim() ?? "",
    quick: sp.f?.trim() ?? "",
    tag: sp.tag?.trim() ?? "",
    sort: isSort(sort) ? sort : "newest",
  } as const;
  const favOnly = sp.fav === "1";

  return (
    <div>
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

      {/* A new key when the Favorites tab is opened or left, so the choices start fresh. */}
      <RecipeBrowser
        key={favOnly ? "fav" : "all"}
        cards={cards}
        lang={lang}
        initial={initial}
        favOnly={favOnly}
      />
    </div>
  );
}
