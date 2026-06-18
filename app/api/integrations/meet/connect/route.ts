import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { buildGoogleAuthUrl } from "@/lib/google/oauth";

/**
 * Google Meet capture runs through the Google Workspace Events API, which
 * needs a Google Cloud OAuth client (GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET)
 * plus a Pub/Sub push subscription configured by a Workspace admin. If those
 * aren't set yet we bounce back with an info flag instead of erroring.
 */
export async function GET() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.redirect(new URL("/auth", appUrl()));

  if (!process.env.GOOGLE_CLIENT_ID) {
    return NextResponse.redirect(
      new URL("/settings?info=meet-setup-required", appUrl()),
    );
  }

  const redirectUri = `${appUrl()}/api/integrations/meet/callback`;
  return NextResponse.redirect(buildGoogleAuthUrl(redirectUri, user.id));
}

function appUrl() {
  return process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3100";
}
