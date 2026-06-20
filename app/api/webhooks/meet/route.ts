import { NextResponse } from "next/server";
import { waitUntil } from "@vercel/functions";
import { processMeeting } from "@/lib/pipeline/process-meeting";
import { createAdminClient } from "@/lib/supabase/admin";
import { logError } from "@/lib/logger";
import { enforce } from "@/lib/ratelimit";

export const runtime = "nodejs";
export const maxDuration = 60;

/**
 * Google Meet support (via Google Workspace Events API / Pub/Sub push).
 *
 * Google delivers events as a Pub/Sub push: a base64-encoded message with a
 * subscription JWT in the Authorization header. In production you MUST verify
 * that JWT (issuer = accounts.google.com, audience = your endpoint) before
 * processing — mirroring the Zoom signature check. This handler shows the same
 * verify → dedupe → async-process shape; wire the JWT verification where noted.
 */
export async function POST(req: Request) {
  const limited = enforce(req, "wh-meet", 600, 10_000);
  if (limited) return limited;

  const raw = await req.text();

  // TODO(prod): verify the Google-signed OIDC token from the
  // `Authorization: Bearer <jwt>` header before trusting the payload.
  // Reject with 401 if verification fails — never process unverified events.
  const authorized = Boolean(req.headers.get("authorization"));
  if (!authorized) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  let envelope: { message?: { data?: string } };
  try {
    envelope = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "bad request" }, { status: 400 });
  }

  const decoded = envelope.message?.data
    ? JSON.parse(Buffer.from(envelope.message.data, "base64").toString("utf8"))
    : null;

  // Expect a conference record with a resolvable recording + owner mapping.
  const conferenceId: string | undefined = decoded?.conferenceRecord?.name;
  const ownerEmail: string | undefined = decoded?.organizer?.email;
  const recordingUrl: string | undefined = decoded?.recording?.driveDestination?.exportUri;

  if (conferenceId && recordingUrl && ownerEmail) {
    waitUntil(
      handleMeetRecording(conferenceId, ownerEmail, recordingUrl).catch((err) =>
        logError(
          "webhook.meet",
          err instanceof Error ? err.message : "async handler failed",
          { conferenceId },
        ),
      ),
    );
  }

  return NextResponse.json({ received: true });
}

async function handleMeetRecording(
  conferenceId: string,
  ownerEmail: string,
  recordingUrl: string,
) {
  const admin = createAdminClient();

  const { data: user } = await admin
    .from("users")
    .select("id")
    .eq("email", ownerEmail)
    .maybeSingle();
  if (!user) return;

  const { data: existing } = await admin
    .from("meetings")
    .select("id, status")
    .eq("user_id", user.id)
    .eq("external_id", conferenceId)
    .maybeSingle();

  if (existing && existing.status !== "received" && existing.status !== "failed") {
    return; // dedupe
  }

  const meetingId =
    existing?.id ??
    (
      await admin
        .from("meetings")
        .insert({
          user_id: user.id,
          title: "Google Meet call",
          status: "received",
          external_id: conferenceId,
        })
        .select("id")
        .single()
    ).data?.id;

  if (!meetingId) return;
  await processMeeting({ meetingId, userId: user.id, audioUrl: recordingUrl });
}
