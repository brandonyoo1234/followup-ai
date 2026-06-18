import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { enforce } from "@/lib/ratelimit";
import type { IntegrationProvider } from "@/lib/types";

const VALID: IntegrationProvider[] = ["zoom", "meet", "hubspot"];

/** Disconnect an integration for the signed-in user (RLS scopes the delete). */
export async function POST(req: Request) {
  const limited = enforce(req, "disconnect", 30, 60_000);
  if (limited) return limited;

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const { provider } = (await req.json().catch(() => ({}))) as {
    provider?: IntegrationProvider;
  };
  if (!provider || !VALID.includes(provider)) {
    return NextResponse.json({ error: "invalid provider" }, { status: 400 });
  }

  const { error } = await supabase
    .from("integrations")
    .delete()
    .eq("user_id", user.id)
    .eq("provider", provider);

  if (error) return NextResponse.json({ error: "failed" }, { status: 500 });
  return NextResponse.json({ ok: true });
}
