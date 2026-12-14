"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { parseCents } from "@/lib/ingredients";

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
  const { error } = await supabase.from("ingredients").insert(data);
  if (error) throw new Error(error.message);
  revalidatePath("/ingredients");
  redirect("/ingredients");
}

export async function updateIngredient(id: string, formData: FormData) {
  const data = readIngredientForm(formData);
  if (!data.name) throw new Error("Name is required");
  const { error } = await supabase.from("ingredients").update(data).eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/ingredients");
  redirect("/ingredients");
}

export async function deleteIngredient(id: string) {
  const { error } = await supabase.from("ingredients").delete().eq("id", id);
  if (error) {
    throw new Error(
      error.message.includes("foreign key")
        ? "Cannot delete — this ingredient is used in a recipe."
        : error.message
    );
  }
  revalidatePath("/ingredients");
  redirect("/ingredients");
}
