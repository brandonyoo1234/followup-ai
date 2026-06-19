import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/config";

/** Lightweight liveness + config check. Exposes no secrets. */
export async function GET() {
  return NextResponse.json({
    status: "ok",
    time: new Date().toISOString(),
    configured: {
      supabase: isSupabaseConfigured,
      anthropic: Boolean(process.env.ANTHROPIC_API_KEY),
      assemblyai: Boolean(process.env.ASSEMBLYAI_API_KEY),
      hubspot: Boolean(
        process.env.HUBSPOT_CLIENT_ID || process.env.HUBSPOT_PRIVATE_APP_TOKEN,
      ),
      zoom: Boolean(process.env.ZOOM_CLIENT_ID),
      google_meet: Boolean(process.env.GOOGLE_CLIENT_ID),
      lemonsqueezy: Boolean(process.env.LEMON_SQUEEZY_API_KEY),
    },
  });
}
