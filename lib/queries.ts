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
