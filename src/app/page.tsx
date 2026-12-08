import Link from "next/link";
import Image from "next/image";
import { supabase, photoUrl } from "@/lib/supabase";
import type { Recipe } from "@/lib/recipes";
import { formatCookTime } from "@/lib/recipes";

type SearchParams = { q?: string; fav?: string; tag?: string };

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const sp = await searchParams;
  const q = sp.q?.trim() ?? "";
  const favOnly = sp.fav === "1";
  const tag = sp.tag?.trim() ?? "";

  let query = supabase.from("recipes").select("*").order("created_at", { ascending: false });
  if (q) query = query.or(`title.ilike.%${q}%,ingredients.ilike.%${q}%,instructions.ilike.%${q}%`);
  if (favOnly) query = query.eq("is_favorite", true);
  if (tag) query = query.contains("tags", [tag]);

  const { data, error } = await query;
  const recipes: Recipe[] = error ? [] : (data ?? []);

  return (
    <div>
      <form className="mb-6 flex gap-2" action="/" method="get">
        <input
          type="text"
          name="q"
          defaultValue={q}
          placeholder="Search by title, ingredients, instructions…"
          className="flex-1 rounded-md border border-neutral-300 px-3 py-2 text-sm bg-white"
        />
        {favOnly && <input type="hidden" name="fav" value="1" />}
        <button
          type="submit"
          className="rounded-md bg-neutral-900 text-white px-4 py-2 text-sm hover:bg-neutral-700"
        >
          Search
        </button>
      </form>

      {error && (
        <div className="rounded-md border border-red-300 bg-red-50 p-4 text-sm text-red-800 mb-6">
          Error loading recipes: {error.message}
        </div>
      )}

      {recipes.length === 0 ? (
        <div className="rounded-md border border-dashed border-neutral-300 p-12 text-center">
          <p className="text-neutral-600">
            {q || favOnly || tag
              ? "No recipes match that filter."
              : "No recipes yet."}
          </p>
          <Link
            href="/recipes/new"
            className="mt-4 inline-block rounded-md bg-neutral-900 text-white px-4 py-2 text-sm hover:bg-neutral-700"
          >
            Add your first recipe
          </Link>
        </div>
      ) : (
        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {recipes.map((r) => (
            <li
              key={r.id}
              className="rounded-lg border border-neutral-200 bg-white overflow-hidden hover:shadow-md transition-shadow"
            >
              <Link href={`/recipes/${r.id}`} className="block">
                {r.photo_path ? (
                  <div className="relative w-full aspect-[4/3] bg-neutral-100">
                    <Image
                      src={photoUrl(r.photo_path)!}
                      alt={r.title}
                      fill
                      className="object-cover"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    />
                  </div>
                ) : (
                  <div className="w-full aspect-[4/3] bg-gradient-to-br from-neutral-100 to-neutral-200 flex items-center justify-center">
                    <span className="text-neutral-400 text-sm">No photo</span>
                  </div>
                )}
                <div className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="font-semibold text-lg leading-tight">{r.title}</h2>
                    {r.is_favorite && <span title="Favorite">★</span>}
                  </div>
                  <div className="mt-2 text-xs text-neutral-500 flex gap-3">
                    {formatCookTime(r.cook_time_minutes) && (
                      <span>{formatCookTime(r.cook_time_minutes)}</span>
                    )}
                    {r.servings && <span>Serves {r.servings}</span>}
                  </div>
                  {r.tags.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {r.tags.slice(0, 4).map((t) => (
                        <span
                          key={t}
                          className="text-xs px-2 py-0.5 rounded-full bg-neutral-100 text-neutral-700"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
