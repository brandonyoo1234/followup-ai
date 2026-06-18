import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

/**
 * Supabase auth callback (email magic-link + Google OAuth).
 * Exchanges the `code` for a session, then routes the user to onboarding
 * (if not yet set up) or the dashboard.
 */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const next = url.searchParams.get("next");

  if (code) {
    const supabase = createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) {
      return NextResponse.redirect(new URL("/auth?error=auth", url.origin));
    }

    // Send new users through onboarding; otherwise honor `next`.
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      const { count } = await supabase
        .from("integrations")
        .select("id", { count: "exact", head: true })
        .eq("user_id", user.id);
      const dest = next || (count && count > 0 ? "/dashboard" : "/onboarding");
      return NextResponse.redirect(new URL(dest, url.origin));
    }
  }

  return NextResponse.redirect(new URL("/dashboard", url.origin));
}
