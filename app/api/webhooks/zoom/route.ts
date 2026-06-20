import { NextResponse } from "next/server";
import { waitUntil } from "@vercel/functions";
import {
  verifyZoomSignature,
  buildZoomUrlValidationResponse,
} from "@/lib/zoom/verify";
import { getZoomAudioDownloadUrl } from "@/lib/zoom/oauth";
import { processMeeting } from "@/lib/pipeline/process-meeting";
import { createAdminClient } from "@/lib/supabase/admin";
import { logError } from "@/lib/logger";
import { enforce } from "@/lib/ratelimit";

// crypto + service-role usage → must run on Node, not edge.
export const runtime = "nodejs";
// Keep the function alive long enough to transcribe + extract + sync a short
// call. (Hobby caps at 60s; Pro can raise this. Long calls should move to the
// AssemblyAI webhook flow so duration stops mattering — see README.)
export const maxDuration = 60;

interface ZoomObject {
  id: string;
  uuid: string;
  topic?: string;
  host_id?: string;
  start_time?: string;
}
interface ZoomEvent {
  event: string;
  payload: {
    account_id?: string;
    plainToken?: string;
    object?: ZoomObject;
  };
}

export async function POST(req: Request) {
  const limited = enforce(req, "wh-zoom", 600, 10_000);
  if (limited) return limited;

  // RAW body is required for signature verification — read once.
  const raw = await req.text();
  const signature = req.headers.get("x-zm-signature");
  const timestamp = req.headers.get("x-zm-request-timestamp");

  let body: ZoomEvent;
  try {
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "bad request" }, { status: 400 });
  }

  // 1) Zoom endpoint URL validation handshake.
  if (body.event === "endpoint.url_validation" && body.payload?.plainToken) {
    return NextResponse.json(
      buildZoomUrlValidationResponse(body.payload.plainToken),
    );
  }

  // 2) Verify signature BEFORE doing anything else.
  if (!verifyZoomSignature(raw, signature, timestamp)) {
    return NextResponse.json({ error: "invalid signature" }, { status: 401 });
  }

  // 3) Only act on terminal events that imply a recording exists.
  const isProcessable =
    body.event === "recording.completed" || body.event === "meeting.ended";
  const obj = body.payload?.object;

  if (isProcessable && obj?.uuid) {
    // Acknowledge fast, but register the background work with waitUntil so the
    // serverless function isn't frozen/killed before processing finishes.
    waitUntil(
      handleZoomRecording(body, obj).catch((err) =>
        logError(
          "webhook.zoom",
          err instanceof Error ? err.message : "async handler failed",
          { event: body.event, uuid: obj.uuid },
        ),
      ),
    );
  }

  // Always acknowledge fast so Zoom doesn't retry.
  return NextResponse.json({ received: true });
}

async function handleZoomRecording(body: ZoomEvent, obj: ZoomObject) {
  const admin = createAdminClient();
  const accountId = body.payload.account_id ?? null;
  const hostId = obj.host_id ?? null;

  // Map the inbound event to one of our users via the stored Zoom account/host.
  const candidates = [accountId, hostId].filter(Boolean) as string[];
  if (!candidates.length) return;

  const { data: integration } = await admin
    .from("integrations")
    .select("user_id")
    .eq("provider", "zoom")
    .in("external_account_id", candidates)
    .maybeSingle();

  if (!integration) {
    await logError("webhook.zoom", "no user mapped to Zoom event", {
      accountId,
      hostId,
    });
    return;
  }
  const userId = integration.user_id;

  // Dedupe: never process the same meeting twice.
  const { data: existing } = await admin
    .from("meetings")
    .select("id, status")
    .eq("user_id", userId)
    .eq("external_id", obj.uuid)
    .maybeSingle();

  if (existing && existing.status !== "received" && existing.status !== "failed") {
    return; // already in-flight or done — ignore duplicate webhook
  }

  // Resolve the audio URL from Zoom's recording API.
  const audio = await getZoomAudioDownloadUrl(userId, obj.uuid);
  if (!audio) {
    await logError("webhook.zoom", "no audio recording found", { uuid: obj.uuid });
    return;
  }

  // Create (or reuse) the meeting row.
  const meetingId =
    existing?.id ??
    (
      await admin
        .from("meetings")
        .insert({
          user_id: userId,
          title: obj.topic || "Zoom meeting",
          status: "received",
          meeting_at: obj.start_time ?? null,
          external_id: obj.uuid,
        })
        .select("id")
        .single()
    ).data?.id;

  if (!meetingId) return;

  await processMeeting({ meetingId, userId, audioUrl: audio.url });
}
