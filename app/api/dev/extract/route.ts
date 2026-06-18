import { NextResponse } from "next/server";
import { extractFromTranscript } from "@/lib/anthropic/extract";
import { enforce } from "@/lib/ratelimit";

export const runtime = "nodejs";
export const maxDuration = 60;

/**
 * DEV-ONLY playground endpoint. Runs the REAL extraction pipeline
 * (lib/anthropic/extract) on a pasted transcript and returns the validated,
 * CRM-safe structured data — no Zoom, no database, no CRM needed. Disabled in
 * production so it can never be hit on a live deployment.
 */
export async function POST(req: Request) {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }

  // Cost guard: cap Claude-backed extraction calls per client.
  const limited = enforce(req, "dev-extract", 12, 60_000);
  if (limited) return limited;

  let transcript = "";
  try {
    const body = (await req.json()) as { transcript?: string };
    transcript = body.transcript ?? "";
  } catch {
    return NextResponse.json({ error: "invalid body" }, { status: 400 });
  }
  if (!transcript || transcript.trim().length < 20) {
    return NextResponse.json(
      { error: "Paste a longer transcript (at least a couple of sentences)." },
      { status: 400 },
    );
  }

  const started = Date.now();
  try {
    const result = await extractFromTranscript(transcript);
    return NextResponse.json({ ok: true, ms: Date.now() - started, result });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "extraction failed",
      },
      { status: 500 },
    );
  }
}
