import { cache } from "react";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

// A Supabase client that acts as the signed-in visitor, from the session cookies.
// Database rules then see who they are. Use it for every change to the data.
export async function createUserClient() {
  const store = await cookies();
  return createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return store.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) store.set(name, value, options);
        } catch {
          // Pages can't set cookies. The proxy refreshes the session instead.
        }
      },
    },
  });
}

export type CurrentUser = {
  id: string;
  name: string;
  avatarUrl: string | null;
};

// The signed-in visitor, or null. Read from the signed sign-in token, whose
// signature is checked here with the project's public key, so most pages
// don't have to wait for a call to the auth server. Changes are still checked
// by the database rules.
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const supabase = await createUserClient();
  const { data, error } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (error || !claims?.sub) return null;
  const meta = (claims.user_metadata ?? {}) as Record<string, unknown>;
  const str = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : null);
  const email = str(claims.email);
  return {
    id: claims.sub,
    name: str(meta.full_name) ?? str(meta.name) ?? email?.split("@")[0] ?? "",
    avatarUrl: str(meta.avatar_url) ?? str(meta.picture),
  };
});

// Whether the signed-in visitor may change ingredient prices and cost settings.
// The database decides (public.is_site_admin), so the site and its rules agree.
export const isSiteAdmin = cache(async (): Promise<boolean> => {
  const user = await getCurrentUser();
  if (!user) return false;
  const supabase = await createUserClient();
  const { data, error } = await supabase.rpc("is_site_admin");
  return !error && data === true;
});

// Only a path on this site, so a sign-in link can't send people elsewhere.
export function safeNext(next: string | null | undefined): string {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return "/";
  return next;
}
