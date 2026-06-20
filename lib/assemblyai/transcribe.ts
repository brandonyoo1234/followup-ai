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
 * Cost guard: reject an audio file that reports a size over the cap before we
 * pay to transcribe it. Returns the byte size (0 if unknown).
 *
 * Some providers (e.g. Zoom download URLs) don't answer HEAD or omit
 * Content-Length. We don't hard-fail on an unknown size — that would block
 * every such recording — we just proceed; AssemblyAI enforces its own limits.
 * When a size IS reported, the cap is enforced strictly.
 */
export async function assertAudioWithinLimit(audioUrl: string): Promise<number> {
  let len = 0;
  try {
    const head = await fetch(audioUrl, { method: "HEAD" });
    if (head.ok) len = Number(head.headers.get("content-length") ?? "0");
  } catch {
    /* HEAD unsupported — fall through and let AssemblyAI handle ingestion */
  }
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
