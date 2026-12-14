import { NextResponse, type NextRequest } from "next/server";
import { createUserClient, safeNext } from "@/lib/auth";

// Google sends the visitor back here. Swap the one-time code for a session.
export async function GET(request: NextRequest) {
  const origin = request.nextUrl.origin;
  const code = request.nextUrl.searchParams.get("code");
  const next = safeNext(request.nextUrl.searchParams.get("next"));
  if (code) {
    const supabase = await createUserClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(next, origin));
  }
  return NextResponse.redirect(new URL(`/?auth_error=1`, origin));
}
