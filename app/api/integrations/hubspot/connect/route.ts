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

  const redirectUri = `${appUrl()}/api/integrations/hubspot/callback`;
  const authorize = new URL("https://app.hubspot.com/oauth/authorize");
  authorize.searchParams.set("client_id", process.env.HUBSPOT_CLIENT_ID!);
  authorize.searchParams.set("redirect_uri", redirectUri);
  authorize.searchParams.set("scope", SCOPES.join(" "));
  authorize.searchParams.set("state", user.id); // CSRF + user binding

  return NextResponse.redirect(authorize.toString());
}

function appUrl() {
  return process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
}
