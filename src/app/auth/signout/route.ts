import { NextResponse, type NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { createUserClient } from "@/lib/auth";

// Sign out. A form posts here, so a link someone else sends can't sign you out.
export async function POST(request: NextRequest) {
  const supabase = await createUserClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  return NextResponse.redirect(new URL("/", request.nextUrl.origin), { status: 303 });
}
