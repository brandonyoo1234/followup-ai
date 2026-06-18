import Anthropic from "@anthropic-ai/sdk";
import { logError } from "@/lib/logger";
import type {
  DealStage,
  ExtractedActionItem,
  ExtractedContact,
  ExtractionResult,
} from "@/lib/types";

// ── Cost-safety constants (ENFORCED — see AGENTS rules) ───────
const MODEL = "claude-sonnet-4-6"; // never opus
const MAX_TOKENS = 1000; // hard cap on every extraction call
const MAX_TRANSCRIPT_TOKENS = 8000; // above this we summarize first
const MAX_RETRIES = 3; // circuit breaker
const VALID_STAGES: DealStage[] = [
  "discovery",
  "qualification",
  "proposal",
  "negotiation",
  "closed",
];

let client: Anthropic | null = null;
function getClient(): Anthropic {
  if (!client) {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) throw new Error("ANTHROPIC_API_KEY is not set");
    client = new Anthropic({ apiKey });
  }
  return client;
}

/** Cheap heuristic token estimate (~4 chars/token). Avoids an API round-trip. */
function estimateTokens(text: string): number {
  return Math.ceil(text.length / 4);
}

const SYSTEM_PROMPT =
  "You are a sales intelligence assistant. Extract structured data from sales call transcripts. " +
  "Return ONLY valid JSON, no prose, no markdown fences. Use this exact shape:\n" +
  `{
  "contacts": [{ "name": "", "email": "", "company": "", "title": "", "phone": "" }],
  "action_items": [{ "owner": "", "task": "", "due_date": "" }],
  "deal_stage": "discovery|qualification|proposal|negotiation|closed",
  "deal_notes": "",
  "next_meeting": "date if mentioned or null",
  "summary": "3-sentence summary"
}\n` +
  "Use null for any unknown field. Never invent contact details that were not stated.";

/**
 * Single guarded Claude call with a retry circuit breaker.
 * Exponential backoff: 500ms, 1s, 2s. Bails after MAX_RETRIES.
 */
async function callClaude(
  system: string,
  user: string,
  maxTokens: number,
): Promise<string> {
  let lastErr: unknown;
  for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
    try {
      const res = await getClient().messages.create({
        model: MODEL,
        max_tokens: maxTokens,
        system,
        messages: [{ role: "user", content: user }],
      });
      const block = res.content.find((b) => b.type === "text");
      if (block && block.type === "text") return block.text;
      throw new Error("No text block in Claude response");
    } catch (err) {
      lastErr = err;
      // Don't retry on auth / bad-request errors — they won't recover.
      const status = (err as { status?: number })?.status;
      if (status === 400 || status === 401 || status === 403) break;
      if (attempt < MAX_RETRIES - 1) {
        await new Promise((r) => setTimeout(r, 500 * 2 ** attempt));
      }
    }
  }
  throw lastErr instanceof Error ? lastErr : new Error("Claude call failed");
}

/**
 * Condenses an over-long transcript into a faithful summary that fits the
 * extraction budget. Called ONLY when the transcript exceeds the token cap.
 */
async function condenseTranscript(transcript: string): Promise<string> {
  const chunkSize = MAX_TRANSCRIPT_TOKENS * 4; // chars
  const chunks: string[] = [];
  for (let i = 0; i < transcript.length; i += chunkSize) {
    chunks.push(transcript.slice(i, i + chunkSize));
  }
  const summaries: string[] = [];
  // Bounded loop — never unbounded over API calls.
  for (const chunk of chunks.slice(0, 8)) {
    const out = await callClaude(
      "Summarize this portion of a sales call transcript. Preserve every name, " +
        "email, company, title, phone number, commitment, date, and deal detail. " +
        "Be concise but lose no factual data.",
      chunk,
      600,
    );
    summaries.push(out);
  }
  return summaries.join("\n\n");
}

// ── Validation ────────────────────────────────────────────────

function asString(v: unknown): string | null {
  if (typeof v !== "string") return null;
  const t = v.trim();
  return t.length ? t : null;
}

function validateContacts(raw: unknown): ExtractedContact[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((c): ExtractedContact | null => {
      if (!c || typeof c !== "object") return null;
      const o = c as Record<string, unknown>;
      const name = asString(o.name);
      if (!name) return null; // a contact with no name is useless to a CRM
      return {
        name,
        email: asString(o.email),
        company: asString(o.company),
        title: asString(o.title),
        phone: asString(o.phone),
      };
    })
    .filter((c): c is ExtractedContact => c !== null);
}

function validateActionItems(raw: unknown): ExtractedActionItem[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((a): ExtractedActionItem | null => {
      if (!a || typeof a !== "object") return null;
      const o = a as Record<string, unknown>;
      const task = asString(o.task);
      if (!task) return null;
      return {
        owner: asString(o.owner) ?? "unassigned",
        task,
        due_date: asString(o.due_date),
      };
    })
    .filter((a): a is ExtractedActionItem => a !== null);
}

function stripFences(text: string): string {
  // Defensive: strip ```json fences if the model adds them despite instructions.
  return text
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
}

/**
 * Parse + validate raw model output into a CRM-safe ExtractionResult.
 * Throws if the payload can't be coerced into the required shape — callers
 * must treat a throw as "do NOT push anything to the CRM".
 */
export function validateExtraction(rawText: string): ExtractionResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(stripFences(rawText));
  } catch {
    // Last resort: pull the outermost {...} block.
    const match = rawText.match(/\{[\s\S]*\}/);
    if (!match) throw new Error("Extraction output was not valid JSON");
    parsed = JSON.parse(match[0]);
  }
  if (!parsed || typeof parsed !== "object") {
    throw new Error("Extraction output was not a JSON object");
  }
  const o = parsed as Record<string, unknown>;

  const stage = asString(o.deal_stage) as DealStage | null;
  const deal_stage: DealStage =
    stage && VALID_STAGES.includes(stage) ? stage : "discovery";

  return {
    contacts: validateContacts(o.contacts),
    action_items: validateActionItems(o.action_items),
    deal_stage,
    deal_notes: asString(o.deal_notes) ?? "",
    next_meeting: asString(o.next_meeting),
    summary: asString(o.summary) ?? "",
  };
}

/**
 * Full extraction pipeline. Given a raw transcript, returns validated,
 * CRM-safe structured data. Summarizes over-long transcripts first so we
 * never blow the token budget, and never sends a raw transcript over the cap.
 */
export async function extractFromTranscript(
  transcript: string,
  meetingId?: string,
): Promise<ExtractionResult> {
  const clean = transcript.trim();
  if (!clean) throw new Error("Empty transcript");

  let input = clean;
  if (estimateTokens(clean) > MAX_TRANSCRIPT_TOKENS) {
    try {
      input = await condenseTranscript(clean);
    } catch (err) {
      await logError(
        "extract.condense",
        err instanceof Error ? err.message : "condense failed",
        { meetingId },
      );
      // Fall back to a hard truncation so extraction can still proceed.
      input = clean.slice(0, MAX_TRANSCRIPT_TOKENS * 4);
    }
  }

  const raw = await callClaude(
    SYSTEM_PROMPT,
    `Transcript:\n"""\n${input}\n"""`,
    MAX_TOKENS,
  );
  return validateExtraction(raw);
}
