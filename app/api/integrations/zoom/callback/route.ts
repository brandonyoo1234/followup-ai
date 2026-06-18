import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { exchangeZoomCode } from "@/lib/zoom/oauth";
import { logError } from "@/lib/logger";

export const runtime = "nodejs";

/** Zoom OAuth callback — stores tokens + the Zoom account/host id for webhook mapping. */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !code || state !== user.id) {
    return NextResponse.redirect(new URL("/settings?error=zoom", url.origin));
  }

  try {
    const redirectUri = `${appUrl()}/api/integrations/zoom/callback`;
    const tokens = await exchangeZoomCode(code, redirectUri);

    // Fetch the Zoom user so we can map inbound webhooks → this user.
    let externalId: string | null = null;
    try {
      const me = await fetch("https://api.zoom.us/v2/users/me", {
        headers: { Authorization: `Bearer ${tokens.access_token}` },
      });
      if (me.ok) {
        const j = (await me.json()) as { id?: string; account_id?: string };
        externalId = j.id ?? j.account_id ?? null;
      }
    } catch {
      /* non-fatal */
    }

    await supabase.from("integrations").upsert(
      {
        user_id: user.id,
        provider: "zoom",
        access_token: tokens.access_token,
        refresh_token: tokens.refresh_token,
        expires_at: new Date(Date.now() + tokens.expires_in * 1000).toISOString(),
        external_account_id: externalId,
      },
      { onConflict: "user_id,provider" },
    );

    return NextResponse.redirect(new URL("/onboarding?step=crm", url.origin));
  } catch (err) {
    await logError(
      "oauth.zoom",
      err instanceof Error ? err.message : "callback failed",
      undefined,
      user.id,
    );
    return NextResponse.redirect(new URL("/settings?error=zoom", url.origin));
  }
}

function appUrl() {
  return process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
}
