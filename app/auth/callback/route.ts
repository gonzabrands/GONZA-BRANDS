import { NextResponse, type NextRequest } from "next/server";
import { supabaseAvailable, supabaseServer } from "@/lib/supabase";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  if (code && supabaseAvailable()) {
    const { data, error } = await (await supabaseServer()).auth.exchangeCodeForSession(code);
    const role = data.user?.user_metadata.role === "designer" ? "designer" : "business";
    if (!error) return NextResponse.redirect(new URL(`/join?role=${role}`, request.url));
  }
  return NextResponse.redirect(new URL("/join?error=confirmation", request.url));
}
