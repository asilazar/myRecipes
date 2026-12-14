"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { LANG_COOKIE, isLang } from "@/lib/i18n";
import { UNITS_COOKIE, isUnitSystem } from "@/lib/scale";

export async function setLanguage(formData: FormData): Promise<void> {
  const lang = formData.get("lang");
  if (!isLang(lang)) return;
  const store = await cookies();
  store.set(LANG_COOKIE, lang, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
  });
  revalidatePath("/", "layout");
}

export async function setUnits(formData: FormData): Promise<void> {
  const units = formData.get("units");
  if (!isUnitSystem(units)) return;
  const store = await cookies();
  store.set(UNITS_COOKIE, units, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
  });
  revalidatePath("/", "layout");
}
