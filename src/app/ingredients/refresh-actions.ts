"use server";

import { revalidatePath } from "next/cache";
import { createUserClient, isSiteAdmin } from "@/lib/auth";

const NOT_ALLOWED = "Only the site's owner can refresh prices.";

// Runs the price update now. The Supabase function checks again that the
// signed-in visitor is the owner before it changes anything.
export async function refreshPricesNow(formData: FormData) {
  if (!(await isSiteAdmin())) throw new Error(NOT_ALLOWED);
  const applyBig = formData.get("apply_big_changes") === "on";
  const supabase = await createUserClient();
  const { error } = await supabase.functions.invoke("refresh-prices", {
    body: { trigger: "button", apply_big_changes: applyBig },
  });
  if (error) throw new Error(error.message);
  revalidatePath("/ingredients");
  revalidatePath("/ingredients/prices");
}

// Saves which store product an ingredient follows, and how many of the
// ingredient's units one product holds.
export async function saveFollowedProduct(ingredientId: string, formData: FormData) {
  if (!(await isSiteAdmin())) throw new Error(NOT_ALLOWED);
  const itemCode = String(formData.get("item_code") ?? "").trim();
  const units = Number(String(formData.get("units_per_item") ?? "").trim());
  const enabled = formData.get("enabled") === "on";
  const supabase = await createUserClient();
  if (!itemCode) {
    const { error } = await supabase
      .from("ingredient_price_sources")
      .delete()
      .eq("ingredient_id", ingredientId);
    if (error) throw new Error(error.message);
  } else {
    if (!(units > 0)) throw new Error("Units per product must be more than 0");
    const { data: rows, error } = await supabase
      .from("ingredient_price_sources")
      .upsert({
        ingredient_id: ingredientId,
        item_code: itemCode,
        units_per_item: units,
        enabled,
        updated_at: new Date().toISOString(),
      })
      .select("ingredient_id");
    if (error) throw new Error(error.message);
    if (!rows?.length) throw new Error(NOT_ALLOWED);
  }
  revalidatePath("/ingredients/prices");
}
