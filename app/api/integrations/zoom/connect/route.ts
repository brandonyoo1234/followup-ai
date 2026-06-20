import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

/** Kick off Zoom OAuth — redirects the signed-in user to Zoom's consent. */
export async function GET() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.redirect(new URL("/auth", appUrl()));

  if (!process.env.ZOOM_CLIENT_ID) {
    return NextResponse.redirect(
      new URL("/settings?info=zoom-setup-required", appUrl()),
    );
  }

  const redirectUri = `${appUrl()}/api/integrations/zoom/callback`;
  const authorize = new URL("https://zoom.us/oauth/authorize");
  authorize.searchParams.set("response_type", "code");
  authorize.searchParams.set("client_id", process.env.ZOOM_CLIENT_ID!);
  authorize.searchParams.set("redirect_uri", redirectUri);
  authorize.searchParams.set("state", user.id);

  return NextResponse.redirect(authorize.toString());
}

function appUrl() {
  return process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
}
