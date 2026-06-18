import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { exchangeGoogleCode, getGoogleEmail } from "@/lib/google/oauth";
import { logError } from "@/lib/logger";

export const runtime = "nodejs";

/** Google (Meet) OAuth callback — stores tokens + the account email for mapping. */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !code || state !== user.id) {
    return NextResponse.redirect(new URL("/settings?error=meet", url.origin));
  }

  try {
    const redirectUri = `${appUrl()}/api/integrations/meet/callback`;
    const tokens = await exchangeGoogleCode(code, redirectUri);
    const email = await getGoogleEmail(tokens.access_token);

    await supabase.from("integrations").upsert(
      {
        user_id: user.id,
        provider: "meet",
        access_token: tokens.access_token,
        refresh_token: tokens.refresh_token ?? null,
        expires_at: new Date(Date.now() + tokens.expires_in * 1000).toISOString(),
        external_account_id: email,
      },
      { onConflict: "user_id,provider" },
    );

    return NextResponse.redirect(new URL("/onboarding?step=crm", url.origin));
  } catch (err) {
    await logError(
      "oauth.meet",
      err instanceof Error ? err.message : "callback failed",
      undefined,
      user.id,
    );
    return NextResponse.redirect(new URL("/settings?error=meet", url.origin));
  }
}

function appUrl() {
  return process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3100";
}
