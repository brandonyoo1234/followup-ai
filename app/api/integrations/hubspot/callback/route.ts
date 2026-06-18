import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { exchangeCodeForToken } from "@/lib/hubspot/client";
import { logError } from "@/lib/logger";

export const runtime = "nodejs";

/** HubSpot OAuth callback — exchanges code, stores tokens, returns to onboarding. */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // State must match the signed-in user (CSRF protection).
  if (!user || !code || state !== user.id) {
    return NextResponse.redirect(new URL("/settings?error=hubspot", url.origin));
  }

  try {
    const redirectUri = `${appUrl()}/api/integrations/hubspot/callback`;
    const tokens = await exchangeCodeForToken(code, redirectUri);

    // Resolve the hub id for webhook → user mapping.
    let hubId: string | null = null;
    try {
      const info = await fetch(
        `https://api.hubapi.com/oauth/v1/access-tokens/${tokens.access_token}`,
      );
      if (info.ok) hubId = String(((await info.json()) as { hub_id?: number }).hub_id ?? "");
    } catch {
      /* non-fatal */
    }

    await supabase.from("integrations").upsert(
      {
        user_id: user.id,
        provider: "hubspot",
        access_token: tokens.access_token,
        refresh_token: tokens.refresh_token,
        expires_at: new Date(Date.now() + tokens.expires_in * 1000).toISOString(),
        external_account_id: hubId,
      },
      { onConflict: "user_id,provider" },
    );

    return NextResponse.redirect(new URL("/onboarding?step=done", url.origin));
  } catch (err) {
    await logError(
      "oauth.hubspot",
      err instanceof Error ? err.message : "callback failed",
      undefined,
      user.id,
    );
    return NextResponse.redirect(new URL("/settings?error=hubspot", url.origin));
  }
}

function appUrl() {
  return process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
}
