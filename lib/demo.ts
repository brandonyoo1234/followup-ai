import type {
  ExtractionResult,
  MeetingStatus,
  SyncStatus,
} from "@/lib/types";

/** A meeting joined with its extraction + sync — what the dashboard renders. */
export interface MeetingDetail {
  id: string;
  title: string;
  meeting_at: string;
  status: MeetingStatus;
  sync_status: SyncStatus;
  hubspot_contact_ids: string[];
  extraction: ExtractionResult | null;
}

const now = Date.now();
const ago = (mins: number) => new Date(now - mins * 60_000).toISOString();

export const DEMO_MEETINGS: MeetingDetail[] = [
  {
    id: "mtg_8f2a",
    title: "Acme Corp — Discovery",
    meeting_at: ago(42),
    status: "synced",
    sync_status: "synced",
    hubspot_contact_ids: ["10421", "10422"],
    extraction: {
      contacts: [
        {
          name: "Dana Whitfield",
          email: "dana@acme.co",
          company: "Acme Corp",
          title: "VP Operations",
          phone: "+1 415 555 0199",
        },
        {
          name: "Marcus Lee",
          email: "marcus@acme.co",
          company: "Acme Corp",
          title: "Director of IT",
          phone: null,
        },
      ],
      action_items: [
        { owner: "You", task: "Send pricing one-pager", due_date: "2026-06-19" },
        {
          owner: "Dana Whitfield",
          task: "Loop in security team for review",
          due_date: null,
        },
      ],
      deal_stage: "discovery",
      deal_notes:
        "Team of 40 on a legacy tool; main pain is manual CRM entry after calls. Budget cycle closes end of Q3.",
      next_meeting: "2026-06-24",
      summary:
        "Acme is evaluating Followup.ai to eliminate manual post-call CRM work for a 40-person sales org. Dana owns the decision and is bought in on the time savings. Next step is a pricing review with their security team before a Q3 close.",
    },
  },
  {
    id: "mtg_3c91",
    title: "Northwind — Proposal Review",
    meeting_at: ago(96),
    status: "synced",
    sync_status: "synced",
    hubspot_contact_ids: ["20988"],
    extraction: {
      contacts: [
        {
          name: "Priya Nair",
          email: "priya@northwind.io",
          company: "Northwind",
          title: "Head of Revenue",
          phone: null,
        },
      ],
      action_items: [
        { owner: "You", task: "Revise proposal to 25 seats", due_date: "2026-06-18" },
      ],
      deal_stage: "proposal",
      deal_notes:
        "Pushing for annual contract at 25 seats. Priya wants SSO confirmed before signing.",
      next_meeting: null,
      summary:
        "Northwind reviewed the proposal and is ready to move on an annual 25-seat plan. Priya's only blocker is SSO support, which we confirmed is on the roadmap. Revised proposal goes out tomorrow.",
    },
  },
  {
    id: "mtg_7d40",
    title: "Globex — Intro Call",
    meeting_at: ago(8),
    status: "extracting",
    sync_status: "pending",
    hubspot_contact_ids: [],
    extraction: null,
  },
  {
    id: "mtg_1b22",
    title: "Initech — Negotiation",
    meeting_at: ago(310),
    status: "failed",
    sync_status: "failed",
    hubspot_contact_ids: [],
    extraction: {
      contacts: [
        {
          name: "Bill Lumbergh",
          email: "bill@initech.com",
          company: "Initech",
          title: "SVP Sales",
          phone: null,
        },
      ],
      action_items: [],
      deal_stage: "negotiation",
      deal_notes: "Negotiating multi-year discount. Legal redlines outstanding.",
      next_meeting: "2026-06-20",
      summary:
        "Initech is deep in negotiation on a multi-year deal and pushing for a steeper discount. Legal redlines are the main holdup. Sync to HubSpot failed — token expired; reconnect required.",
    },
  },
];
