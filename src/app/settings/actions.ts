"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createUserClient, isSiteAdmin } from "@/lib/auth";
import { parseCents } from "@/lib/ingredients";

const NOT_ALLOWED = "Only the site's owner can change cost settings.";

export async function updateSettings(formData: FormData) {
  if (!(await isSiteAdmin())) throw new Error(NOT_ALLOWED);
  const hourly_rate_cents = parseCents(String(formData.get("hourly_rate") ?? ""));
  const currency = String(formData.get("currency") ?? "ILS").trim().toUpperCase() || "ILS";

  // Saved as the signed-in visitor, so the database rules decide.
  const supabase = await createUserClient();
  const { data: rows, error } = await supabase
    .from("app_settings")
    .upsert([
      { key: "hourly_rate_cents", value: String(hourly_rate_cents) },
      { key: "currency", value: currency },
    ])
    .select("key");
  if (error) throw new Error(error.message);
  if ((rows?.length ?? 0) < 2) throw new Error(NOT_ALLOWED);

  revalidatePath("/", "layout");
  redirect("/settings");
}
