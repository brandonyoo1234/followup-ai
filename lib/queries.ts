import "server-only";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/config";
import { DEMO_MEETINGS, type MeetingDetail } from "@/lib/demo";
import type {
  ExtractionRow,
  MeetingRow,
  Plan,
  SyncRow,
  IntegrationProvider,
  ExtractedActionItem,
  DealStage,
} from "@/lib/types";

/** Meetings for the dashboard, joined with extraction + latest sync. */
export async function getDashboardMeetings(): Promise<MeetingDetail[]> {
  if (!isSupabaseConfigured) return DEMO_MEETINGS;

  const supabase = createClient();
  const { data: meetings } = await supabase
    .from("meetings")
    .select("*")
    .order("created_at", { ascending: false })
    .returns<MeetingRow[]>();

  if (!meetings?.length) return [];

  const ids = meetings.map((m) => m.id);
  const [{ data: extractions }, { data: syncs }] = await Promise.all([
    supabase.from("extractions").select("*").in("meeting_id", ids).returns<ExtractionRow[]>(),
    supabase
      .from("syncs")
      .select("*")
      .in("meeting_id", ids)
      .order("created_at", { ascending: false })
      .returns<SyncRow[]>(),
  ]);

  const exByMeeting = new Map((extractions ?? []).map((e) => [e.meeting_id, e]));
  const syncByMeeting = new Map<string, SyncRow>();
  for (const s of syncs ?? []) {
    if (!syncByMeeting.has(s.meeting_id)) syncByMeeting.set(s.meeting_id, s);
  }

  return meetings.map((m): MeetingDetail => {
    const ex = exByMeeting.get(m.id);
    const sync = syncByMeeting.get(m.id);
    return {
      id: m.id,
      title: m.title,
      meeting_at: m.meeting_at ?? m.created_at,
      status: m.status,
      sync_status: sync?.status ?? "pending",
      hubspot_contact_ids: sync?.hubspot_contact_ids ?? [],
      extraction: ex
        ? {
            contacts: ex.contacts,
            action_items: ex.action_items,
            deal_stage: ex.deal_updates?.deal_stage ?? "discovery",
            deal_notes: ex.deal_updates?.deal_notes ?? "",
            next_meeting: ex.deal_updates?.next_meeting ?? null,
            summary: ex.summary,
          }
        : null,
    };
  });
}

export interface AccountState {
  email: string;
  plan: Plan;
  connected: Record<IntegrationProvider, boolean>;
}

/** Current user's plan + which integrations are connected. */
export async function getAccountState(): Promise<AccountState> {
  if (!isSupabaseConfigured) {
    return {
      email: "demo@followup.ai",
      plan: "pro",
      connected: { zoom: true, meet: false, hubspot: true },
    };
  }

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const connected: Record<IntegrationProvider, boolean> = {
    zoom: false,
    meet: false,
    hubspot: false,
  };

  if (!user) return { email: "", plan: "free", connected };

  const [{ data: profile }, { data: integrations }] = await Promise.all([
    supabase.from("users").select("plan, email").eq("id", user.id).maybeSingle(),
    supabase.from("integrations").select("provider").eq("user_id", user.id),
  ]);

  for (const row of integrations ?? []) {
    connected[(row as { provider: IntegrationProvider }).provider] = true;
  }
  // Private-app mode counts as connected even without an OAuth row.
  if (process.env.HUBSPOT_PRIVATE_APP_TOKEN) connected.hubspot = true;

  return {
    email: profile?.email ?? user.email ?? "",
    plan: (profile?.plan as Plan) ?? "free",
    connected,
  };
}

// ── Aggregations across all meetings (Contacts / Follow-ups / Insights) ──────
// All of these build on getDashboardMeetings(), so they work the same in demo
// mode and against live data.

export interface AggregatedContact {
  name: string;
  email: string | null;
  company: string | null;
  title: string | null;
  phone: string | null;
  meetingCount: number;
  lastSeen: string;
}

/** Every contact extracted across calls, deduped by email (or name). */
export async function getContacts(): Promise<AggregatedContact[]> {
  const meetings = await getDashboardMeetings();
  const byKey = new Map<string, AggregatedContact>();

  for (const m of meetings) {
    if (!m.extraction) continue;
    for (const c of m.extraction.contacts) {
      const key = (c.email || c.name).trim().toLowerCase();
      const existing = byKey.get(key);
      if (existing) {
        existing.meetingCount += 1;
        if (m.meeting_at > existing.lastSeen) existing.lastSeen = m.meeting_at;
        existing.email ??= c.email;
        existing.company ??= c.company;
        existing.title ??= c.title;
        existing.phone ??= c.phone;
      } else {
        byKey.set(key, { ...c, meetingCount: 1, lastSeen: m.meeting_at });
      }
    }
  }

  return [...byKey.values()].sort((a, b) => b.lastSeen.localeCompare(a.lastSeen));
}

export interface AggregatedActionItem extends ExtractedActionItem {
  meetingId: string;
  meetingTitle: string;
  meetingAt: string;
}

/** Every action item across calls, soonest due date first (undated last). */
export async function getActionItems(): Promise<AggregatedActionItem[]> {
  const meetings = await getDashboardMeetings();
  const items: AggregatedActionItem[] = [];

  for (const m of meetings) {
    if (!m.extraction) continue;
    for (const a of m.extraction.action_items) {
      items.push({
        ...a,
        meetingId: m.id,
        meetingTitle: m.title,
        meetingAt: m.meeting_at,
      });
    }
  }

  return items.sort((a, b) => {
    if (!a.due_date && !b.due_date) return 0;
    if (!a.due_date) return 1;
    if (!b.due_date) return -1;
    return a.due_date.localeCompare(b.due_date);
  });
}

export interface Insights {
  totals: {
    meetings: number;
    synced: number;
    contacts: number;
    actionItems: number;
  };
  syncRate: number;
  dealStages: { stage: DealStage; count: number }[];
  byDay: { date: string; count: number }[];
}

const STAGE_ORDER: DealStage[] = [
  "discovery",
  "qualification",
  "proposal",
  "negotiation",
  "closed",
];

/** Roll-up stats for the Insights page. */
export async function getInsights(): Promise<Insights> {
  const meetings = await getDashboardMeetings();

  let synced = 0;
  let contacts = 0;
  let actionItems = 0;
  const stageCounts = new Map<DealStage, number>();
  const dayCounts = new Map<string, number>();

  for (const m of meetings) {
    if (m.status === "synced") synced += 1;
    if (m.extraction) {
      contacts += m.extraction.contacts.length;
      actionItems += m.extraction.action_items.length;
      const stage = m.extraction.deal_stage;
      stageCounts.set(stage, (stageCounts.get(stage) ?? 0) + 1);
    }
    const day = (m.meeting_at || "").slice(0, 10);
    if (day) dayCounts.set(day, (dayCounts.get(day) ?? 0) + 1);
  }

  // Last 14 days, oldest → newest, zero-filled.
  const byDay: { date: string; count: number }[] = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    byDay.push({ date: key, count: dayCounts.get(key) ?? 0 });
  }

  return {
    totals: { meetings: meetings.length, synced, contacts, actionItems },
    syncRate: meetings.length ? Math.round((synced / meetings.length) * 100) : 0,
    dealStages: STAGE_ORDER.map((stage) => ({
      stage,
      count: stageCounts.get(stage) ?? 0,
    })),
    byDay,
  };
}
