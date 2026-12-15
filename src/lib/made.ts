import { createUserClient } from "@/lib/auth";

// When the signed-in person last made each recipe ("I made this").
// Empty when nobody is signed in, or before the recipe_cooks table exists,
// so pages keep working either way.
export async function getMadeDates(
  userId: string | null | undefined,
  recipeIds?: string[]
): Promise<Map<string, string>> {
  const made = new Map<string, string>();
  if (!userId) return made;
  const supabase = await createUserClient();
  let query = supabase.from("recipe_cooks").select("recipe_id, made_at").eq("user_id", userId);
  if (recipeIds) {
    if (recipeIds.length === 0) return made;
    query = query.in("recipe_id", recipeIds);
  }
  const { data, error } = await query;
  if (error || !data) return made;
  for (const row of data as { recipe_id: string; made_at: string }[]) made.set(row.recipe_id, row.made_at);
  return made;
}
