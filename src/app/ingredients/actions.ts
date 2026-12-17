"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createUserClient, isSiteAdmin } from "@/lib/auth";
import { parseCents } from "@/lib/ingredients";

const NOT_ALLOWED = "Only the site's owner can change ingredients.";

// Prices are changed as the signed-in visitor, so the database rules decide.
async function adminClient() {
  if (!(await isSiteAdmin())) throw new Error(NOT_ALLOWED);
  return createUserClient();
}

function readIngredientForm(formData: FormData) {
  return {
    name: String(formData.get("name") ?? "").trim(),
    name_he: String(formData.get("name_he") ?? "").trim() || null,
    unit: String(formData.get("unit") ?? "").trim() || "each",
    unit_price_cents: parseCents(String(formData.get("unit_price") ?? "")),
    notes: String(formData.get("notes") ?? "").trim() || null,
  };
}

export async function createIngredient(formData: FormData) {
  const data = readIngredientForm(formData);
  if (!data.name) throw new Error("Name is required");
  const supabase = await adminClient();
  const { error } = await supabase.from("ingredients").insert(data);
  if (error) throw new Error(error.message);
  revalidatePath("/ingredients");
  redirect("/ingredients");
}

export async function updateIngredient(id: string, formData: FormData) {
  const data = readIngredientForm(formData);
  if (!data.name) throw new Error("Name is required");
  const supabase = await adminClient();
  const { data: rows, error } = await supabase
    .from("ingredients")
    .update(data)
    .eq("id", id)
    .select("id");
  if (error) throw new Error(error.message);
  if (!rows?.length) throw new Error(NOT_ALLOWED);
  revalidatePath("/ingredients");
  redirect("/ingredients");
}

export async function deleteIngredient(id: string) {
  const supabase = await adminClient();
  const { data: rows, error } = await supabase
    .from("ingredients")
    .delete()
    .eq("id", id)
    .select("id");
  if (error) {
    throw new Error(
      error.message.includes("foreign key")
        ? "Cannot delete — this ingredient is used in a recipe."
        : error.message
    );
  }
  if (!rows?.length) throw new Error(NOT_ALLOWED);
  revalidatePath("/ingredients");
  redirect("/ingredients");
}
