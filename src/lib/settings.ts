import { supabase } from "./supabase";

export type AppSettings = {
  hourly_rate_cents: number;
  currency: string;
};

export async function getSettings(): Promise<AppSettings> {
  const { data } = await supabase.from("app_settings").select("key, value");
  const map = new Map<string, string>((data ?? []).map((r) => [r.key, r.value]));
  return {
    hourly_rate_cents: parseInt(map.get("hourly_rate_cents") ?? "0", 10) || 0,
    currency: map.get("currency") ?? "ILS",
  };
}
