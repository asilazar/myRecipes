"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { parseCents } from "@/lib/ingredients";

export async function updateSettings(formData: FormData) {
  const hourly_rate_cents = parseCents(String(formData.get("hourly_rate") ?? ""));
  const currency = String(formData.get("currency") ?? "ILS").trim().toUpperCase() || "ILS";

  const { error } = await supabase.from("app_settings").upsert([
    { key: "hourly_rate_cents", value: String(hourly_rate_cents) },
    { key: "currency", value: currency },
  ]);
  if (error) throw new Error(error.message);

  revalidatePath("/", "layout");
  redirect("/settings");
}
