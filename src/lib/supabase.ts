import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(url, anonKey, {
  auth: { persistSession: false },
});

export const PHOTO_BUCKET = "recipe-photos";

export function photoUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  // Pictures kept in the site itself (public/) are stored as "/..." paths.
  if (path.startsWith("/")) return path;
  const { data } = supabase.storage.from(PHOTO_BUCKET).getPublicUrl(path);
  return data.publicUrl;
}
