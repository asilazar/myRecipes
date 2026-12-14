"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { supabase, PHOTO_BUCKET } from "@/lib/supabase";
import { parseTags, type RecipeInput } from "@/lib/recipes";
import { parseQuantity } from "@/lib/ingredients";

function parseIntOrNull(v: FormDataEntryValue | null): number | null {
  if (v == null || v === "") return null;
  const n = parseInt(String(v), 10);
  return Number.isFinite(n) ? n : null;
}

async function uploadPhoto(file: File, recipeId: string): Promise<string | null> {
  if (!file || file.size === 0) return null;
  const ext = file.name.includes(".") ? file.name.split(".").pop() : "jpg";
  const path = `${recipeId}/${Date.now()}.${ext}`;
  const { error } = await supabase.storage
    .from(PHOTO_BUCKET)
    .upload(path, file, { contentType: file.type, upsert: false });
  if (error) throw new Error(`Photo upload failed: ${error.message}`);
  return path;
}

function textOrNull(v: FormDataEntryValue | null): string | null {
  const s = String(v ?? "").trim();
  return s ? s : null;
}

// The form sends both languages: the one being edited as visible fields,
// the other as hidden fields, so neither is lost.
function readRecipeForm(formData: FormData): Omit<RecipeInput, "photo_path"> {
  const title_he = textOrNull(formData.get("title_he"));
  let title = String(formData.get("title") ?? "").trim();
  // The English title is required in the database; a recipe written only in
  // Hebrew uses its Hebrew title there too.
  if (!title && title_he) title = title_he;
  return {
    title,
    ingredients: String(formData.get("ingredients") ?? ""),
    instructions: String(formData.get("instructions") ?? ""),
    title_he,
    ingredients_he: textOrNull(formData.get("ingredients_he")),
    instructions_he: textOrNull(formData.get("instructions_he")),
    notes: textOrNull(formData.get("notes")),
    notes_he: textOrNull(formData.get("notes_he")),
    tags_he: parseTags(String(formData.get("tags_he") ?? "")),
    servings: parseIntOrNull(formData.get("servings")),
    cook_time_minutes: parseIntOrNull(formData.get("cook_time_minutes")),
    tags: parseTags(String(formData.get("tags") ?? "")),
    is_favorite: formData.get("is_favorite") === "on",
  };
}

type CostedRow = {
  ingredient_id: string;
  quantity: number;
  notes: string | null;
  notes_he: string | null;
  position: number;
};

function readCostedItems(formData: FormData): CostedRow[] {
  const ids = formData.getAll("ri_ingredient_id").map(String);
  const qtys = formData.getAll("ri_quantity").map(String);
  const notes = formData.getAll("ri_notes").map(String);
  const notesHe = formData.getAll("ri_notes_he").map(String);
  const rows: CostedRow[] = [];
  for (let i = 0; i < ids.length; i++) {
    const ingredient_id = ids[i];
    if (!ingredient_id) continue;
    const quantity = parseQuantity(qtys[i]);
    rows.push({
      ingredient_id,
      quantity,
      notes: notes[i]?.trim() || null,
      notes_he: notesHe[i]?.trim() || null,
      position: i,
    });
  }
  return rows;
}

async function replaceRecipeIngredients(recipeId: string, rows: CostedRow[]) {
  const { error: delError } = await supabase
    .from("recipe_ingredients")
    .delete()
    .eq("recipe_id", recipeId);
  if (delError) throw new Error(delError.message);

  if (rows.length === 0) return;
  const { error } = await supabase
    .from("recipe_ingredients")
    .insert(rows.map((r) => ({ ...r, recipe_id: recipeId })));
  if (error) throw new Error(error.message);
}

export async function createRecipe(formData: FormData): Promise<void> {
  const base = readRecipeForm(formData);
  if (!base.title) throw new Error("Title is required");
  const costed = readCostedItems(formData);

  const { data: created, error } = await supabase
    .from("recipes")
    .insert({ ...base, photo_path: null })
    .select("id")
    .single();
  if (error) throw new Error(error.message);

  await replaceRecipeIngredients(created.id, costed);

  const photo = formData.get("photo") as File | null;
  if (photo && photo.size > 0) {
    const path = await uploadPhoto(photo, created.id);
    await supabase.from("recipes").update({ photo_path: path }).eq("id", created.id);
  }

  revalidatePath("/");
  redirect(`/recipes/${created.id}`);
}

export async function updateRecipe(id: string, formData: FormData): Promise<void> {
  const base = readRecipeForm(formData);
  if (!base.title) throw new Error("Title is required");
  const costed = readCostedItems(formData);

  let photo_path: string | undefined;
  const photo = formData.get("photo") as File | null;
  if (photo && photo.size > 0) {
    photo_path = (await uploadPhoto(photo, id)) ?? undefined;
  }

  const payload: Partial<RecipeInput> = { ...base };
  if (photo_path !== undefined) payload.photo_path = photo_path;

  const { error } = await supabase.from("recipes").update(payload).eq("id", id);
  if (error) throw new Error(error.message);

  await replaceRecipeIngredients(id, costed);

  revalidatePath("/");
  revalidatePath(`/recipes/${id}`);
  redirect(`/recipes/${id}`);
}

export async function deleteRecipe(id: string): Promise<void> {
  const { error } = await supabase.from("recipes").delete().eq("id", id);
  if (error) throw new Error(error.message);

  const { data: files } = await supabase.storage.from(PHOTO_BUCKET).list(id);
  if (files && files.length > 0) {
    await supabase.storage.from(PHOTO_BUCKET).remove(files.map((f) => `${id}/${f.name}`));
  }

  revalidatePath("/");
  redirect("/");
}

export async function toggleFavorite(id: string, next: boolean): Promise<void> {
  const { error } = await supabase
    .from("recipes")
    .update({ is_favorite: next })
    .eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/");
  revalidatePath(`/recipes/${id}`);
}
