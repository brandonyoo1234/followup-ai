// ─────────────────────────────────────────────────────────────
// Shared domain types for Followup.ai.
// DB row types mirror the Supabase schema (see supabase/migrations).
// ─────────────────────────────────────────────────────────────

export type Plan = "free" | "starter" | "pro" | "team";

export type MeetingStatus =
  | "received" // webhook fired, queued
  | "transcribing" // sent to AssemblyAI
  | "extracting" // transcript ready, Claude running
  | "syncing" // pushing to CRM
  | "synced" // done
  | "failed"; // any step errored

export type SyncStatus = "pending" | "synced" | "failed";

export type DealStage =
  | "discovery"
  | "qualification"
  | "proposal"
  | "negotiation"
  | "closed";

export type IntegrationProvider = "zoom" | "meet" | "hubspot";

// ── DB rows ──────────────────────────────────────────────────

export interface UserRow {
  id: string;
  email: string;
  plan: Plan;
  lemon_squeezy_id: string | null;
  created_at: string;
}

export interface IntegrationRow {
  id: string;
  user_id: string;
  provider: IntegrationProvider;
  access_token: string;
  refresh_token: string | null;
  expires_at: string | null;
  external_account_id: string | null;
  created_at: string;
}

export interface MeetingRow {
  id: string;
  user_id: string;
  title: string;
  transcript_url: string | null;
  raw_transcript: string | null;
  status: MeetingStatus;
  meeting_at: string | null;
  external_id: string | null; // dedupe key from the webhook source
  created_at: string;
}

export interface ExtractionRow {
  id: string;
  meeting_id: string;
  contacts: ExtractedContact[];
  action_items: ExtractedActionItem[];
  deal_updates: DealUpdates;
  summary: string;
  created_at: string;
}

export interface SyncRow {
  id: string;
  meeting_id: string;
  crm: "hubspot";
  status: SyncStatus;
  hubspot_contact_ids: string[] | null;
  error_log: string | null;
  created_at: string;
}

// ── Claude extraction output (validated before any CRM write) ──

export interface ExtractedContact {
  name: string;
  email: string | null;
  company: string | null;
  title: string | null;
  phone: string | null;
}

export interface ExtractedActionItem {
  owner: string;
  task: string;
  due_date: string | null;
}

export interface DealUpdates {
  deal_stage: DealStage;
  deal_notes: string;
  next_meeting: string | null;
}

/** The full, validated shape returned by the extraction pipeline. */
export interface ExtractionResult {
  contacts: ExtractedContact[];
  action_items: ExtractedActionItem[];
  deal_stage: DealStage;
  deal_notes: string;
  next_meeting: string | null;
  summary: string;
}
