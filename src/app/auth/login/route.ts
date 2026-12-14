import { NextResponse, type NextRequest } from "next/server";
import { createUserClient, safeNext } from "@/lib/auth";

// Starts "Sign in with Google" and sends the visitor to Google.
export async function GET(request: NextRequest) {
  const next = safeNext(request.nextUrl.searchParams.get("next"));
  const origin = request.nextUrl.origin;
  const supabase = await createUserClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${origin}/auth/callback?next=${encodeURIComponent(next)}`,
      skipBrowserRedirect: true,
    },
  });
  if (error || !data.url) {
    return NextResponse.redirect(new URL(`/?auth_error=1`, origin));
  }
  return NextResponse.redirect(data.url);
}
