import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { supabase, photoUrl } from "@/lib/supabase";
import { formatCookTime, type Recipe } from "@/lib/recipes";
import { deleteRecipe, toggleFavorite } from "@/app/actions";

export default async function RecipeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { data, error } = await supabase
    .from("recipes")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error || !data) notFound();
  const recipe = data as Recipe;

  const toggle = async () => {
    "use server";
    await toggleFavorite(recipe.id, !recipe.is_favorite);
  };
  const remove = async () => {
    "use server";
    await deleteRecipe(recipe.id);
  };

  return (
    <article className="max-w-3xl">
      <div className="flex items-start justify-between gap-4 mb-4">
        <h1 className="text-3xl font-semibold tracking-tight">{recipe.title}</h1>
        <div className="flex items-center gap-2 shrink-0">
          <form action={toggle}>
            <button
              type="submit"
              className="rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-sm hover:bg-neutral-50"
              title={recipe.is_favorite ? "Remove from favorites" : "Add to favorites"}
            >
              {recipe.is_favorite ? "★ Favorite" : "☆ Favorite"}
            </button>
          </form>
          <Link
            href={`/recipes/${recipe.id}/edit`}
            className="rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-sm hover:bg-neutral-50"
          >
            Edit
          </Link>
          <form action={remove}>
            <button
              type="submit"
              className="rounded-md border border-red-300 bg-white px-3 py-1.5 text-sm text-red-700 hover:bg-red-50"
            >
              Delete
            </button>
          </form>
        </div>
      </div>

      <div className="mb-6 flex flex-wrap items-center gap-3 text-sm text-neutral-600">
        {formatCookTime(recipe.cook_time_minutes) && (
          <span>⏱ {formatCookTime(recipe.cook_time_minutes)}</span>
        )}
        {recipe.servings && <span>🍽 Serves {recipe.servings}</span>}
        {recipe.tags.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {recipe.tags.map((t) => (
              <Link
                key={t}
                href={`/?tag=${encodeURIComponent(t)}`}
                className="text-xs px-2 py-0.5 rounded-full bg-neutral-100 text-neutral-700 hover:bg-neutral-200"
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

      <div className="grid md:grid-cols-[1fr_2fr] gap-8">
        <section>
          <h2 className="text-lg font-semibold mb-3">Ingredients</h2>
          <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed">
            {recipe.ingredients || "—"}
          </pre>
        </section>
        <section>
          <h2 className="text-lg font-semibold mb-3">Instructions</h2>
          <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed">
            {recipe.instructions || "—"}
          </pre>
        </section>
      </div>
    </article>
  );
}
