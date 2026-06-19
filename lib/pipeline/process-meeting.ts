import { createAdminClient } from "@/lib/supabase/admin";
import { transcribeAudio } from "@/lib/assemblyai/transcribe";
import { extractFromTranscript } from "@/lib/anthropic/extract";
import { syncToHubSpot } from "@/lib/hubspot/client";
import { logError } from "@/lib/logger";
import type { MeetingRow, MeetingStatus } from "@/lib/types";

interface ProcessArgs {
  meetingId: string;
  userId: string;
  /** Remote audio URL AssemblyAI can ingest (Zoom download URL or signed storage URL). */
  audioUrl: string;
  /** If the audio was staged in Supabase storage, its path — deleted after transcription. */
  storagePath?: string;
}

/**
 * End-to-end async processor: transcribe → extract → sync.
 * Designed to run AFTER the webhook has returned 200. Every external call is
 * wrapped; failures flip the meeting to `failed` and are logged. Idempotent:
 * a meeting already past `received`/`failed` is skipped (no re-transcription).
 */
export async function processMeeting({
  meetingId,
  userId,
  audioUrl,
  storagePath,
}: ProcessArgs): Promise<void> {
  const admin = createAdminClient();

  const setStatus = (status: MeetingStatus, patch: Partial<MeetingRow> = {}) =>
    admin.from("meetings").update({ status, ...patch }).eq("id", meetingId);

  // ── Idempotency guard: never re-process / re-transcribe. ──────
  const { data: meeting } = await admin
    .from("meetings")
    .select("*")
    .eq("id", meetingId)
    .single<MeetingRow>();

  if (!meeting) {
    await logError("pipeline", "meeting not found", { meetingId }, userId);
    return;
  }
  if (!["received", "failed"].includes(meeting.status)) {
    // Already transcribing/extracting/syncing/synced — leave it alone.
    return;
  }

  try {
    // 1) Transcribe ───────────────────────────────────────────
    await setStatus("transcribing");
    const transcript = await transcribeAudio(audioUrl);
    await setStatus("extracting", { raw_transcript: transcript });

    // Clean up the staged audio immediately (cost + privacy).
    if (storagePath) {
      await admin.storage.from("recordings").remove([storagePath]);
    }

    // 2) Extract (validated, CRM-safe) ────────────────────────
    const extraction = await extractFromTranscript(transcript, meetingId);

    await admin.from("extractions").upsert(
      {
        meeting_id: meetingId,
        contacts: extraction.contacts,
        action_items: extraction.action_items,
        deal_updates: {
          deal_stage: extraction.deal_stage,
          deal_notes: extraction.deal_notes,
          next_meeting: extraction.next_meeting,
        },
        summary: extraction.summary,
      },
      { onConflict: "meeting_id" },
    );

    // 3) Sync to HubSpot (only if connected) ──────────────────
    await setStatus("syncing");
    const { data: hubspot } = await admin
      .from("integrations")
      .select("id")
      .eq("user_id", userId)
      .eq("provider", "hubspot")
      .maybeSingle();
    const hubspotConnected =
      Boolean(hubspot) || Boolean(process.env.HUBSPOT_PRIVATE_APP_TOKEN);

    // Always record the sync attempt (status before + after).
    const { data: syncRow } = await admin
      .from("syncs")
      .insert({ meeting_id: meetingId, crm: "hubspot", status: "pending" })
      .select("id")
      .single();

    if (!hubspotConnected) {
      // No CRM connected — extraction is done, mark synced without a push.
      await admin
        .from("syncs")
        .update({ status: "synced", hubspot_contact_ids: [] })
        .eq("id", syncRow?.id);
      await setStatus("synced");
      return;
    }

    try {
      const { contactIds } = await syncToHubSpot(
        userId,
        meeting.title,
        extraction,
      );
      await admin
        .from("syncs")
        .update({ status: "synced", hubspot_contact_ids: contactIds })
        .eq("id", syncRow?.id);
      await setStatus("synced");
    } catch (syncErr) {
      const msg = syncErr instanceof Error ? syncErr.message : "sync failed";
      await admin
        .from("syncs")
        .update({ status: "failed", error_log: msg })
        .eq("id", syncRow?.id);
      await setStatus("failed");
      await logError("pipeline.sync", msg, { meetingId }, userId);
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : "processing failed";
    await setStatus("failed");
    await logError("pipeline", msg, { meetingId }, userId);
  }
}
