import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const SCOPES = [
  "oauth",
  "crm.objects.contacts.read",
  "crm.objects.contacts.write",
];

/** Kick off HubSpot OAuth — redirects the signed-in user to HubSpot's consent. */
export async function GET() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.redirect(new URL("/auth", appUrl()));

  // Private App token mode: one shared HubSpot account, no per-user OAuth app.
  // HubSpot is already connected via the token, so don't send the user to a
  // (broken, empty-client_id) OAuth screen — just continue.
  if (process.env.HUBSPOT_PRIVATE_APP_TOKEN) {
    return NextResponse.redirect(new URL("/dashboard", appUrl()));
  }

  // No OAuth client configured at all — bounce back with an info flag rather
  // than rendering HubSpot's "Unable to load app information" error.
  if (!process.env.HUBSPOT_CLIENT_ID) {
    return NextResponse.redirect(
      new URL("/settings?info=hubspot-setup-required", appUrl()),
    );
  }

  const redirectUri = `${appUrl()}/api/integrations/hubspot/callback`;
  const authorize = new URL("https://app.hubspot.com/oauth/authorize");
  authorize.searchParams.set("client_id", process.env.HUBSPOT_CLIENT_ID);
  authorize.searchParams.set("redirect_uri", redirectUri);
  authorize.searchParams.set("scope", SCOPES.join(" "));
  authorize.searchParams.set("state", user.id); // CSRF + user binding

  return NextResponse.redirect(authorize.toString());
}

function appUrl() {
  return process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3100";
}
