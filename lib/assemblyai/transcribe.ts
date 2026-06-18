import { AssemblyAI } from "assemblyai";

const MAX_FILE_BYTES = 500 * 1024 * 1024; // 500MB hard cap

let client: AssemblyAI | null = null;
function getClient(): AssemblyAI {
  if (!client) {
    const apiKey = process.env.ASSEMBLYAI_API_KEY;
    if (!apiKey) throw new Error("ASSEMBLYAI_API_KEY is not set");
    client = new AssemblyAI({ apiKey });
  }
  return client;
}

/**
 * Guard: confirm a remote audio file is within the size cap before we pay
 * to transcribe it. Returns the byte size, or throws if too large/unknown.
 */
export async function assertAudioWithinLimit(audioUrl: string): Promise<number> {
  const head = await fetch(audioUrl, { method: "HEAD" });
  if (!head.ok) throw new Error(`Could not HEAD audio (${head.status})`);
  const len = Number(head.headers.get("content-length") ?? "0");
  if (!len) throw new Error("Audio file size unknown — refusing to transcribe");
  if (len > MAX_FILE_BYTES) {
    throw new Error(`Audio file ${len} bytes exceeds 500MB cap`);
  }
  return len;
}

/**
 * Transcribe an audio file by URL. AssemblyAI ingests the URL directly, so we
 * never hold the bytes server-side. Caller is responsible for:
 *   1. verifying the webhook before invoking this
 *   2. checking the meeting isn't already transcribed (status guard)
 *   3. deleting the stored audio after this resolves
 */
export async function transcribeAudio(audioUrl: string): Promise<string> {
  await assertAudioWithinLimit(audioUrl);

  const transcript = await getClient().transcripts.transcribe({
    audio: audioUrl,
  });

  if (transcript.status === "error") {
    throw new Error(transcript.error ?? "AssemblyAI transcription failed");
  }
  if (!transcript.text) {
    throw new Error("AssemblyAI returned an empty transcript");
  }
  return transcript.text;
}
