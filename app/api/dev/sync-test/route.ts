import { NextResponse } from "next/server";
import { syncToHubSpot } from "@/lib/hubspot/client";
import { enforce } from "@/lib/ratelimit";
import type { ExtractionResult } from "@/lib/types";

export const runtime = "nodejs";

/**
 * DEV-ONLY. Pushes a clearly-labeled SAMPLE extraction to the connected HubSpot
 * so the CRM write path (create contact + attach note) can be verified without
 * a real meeting. Creates one test contact you can safely delete. Disabled in
 * production.
 */
export async function POST(req: Request) {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }
  const limited = enforce(req, "dev-sync", 5, 60_000);
  if (limited) return limited;

  const sample: ExtractionResult = {
    contacts: [
      {
        name: "Followup Test Contact",
        email: "followup-test@example.com",
        company: "Acme (Test)",
        title: "VP Test",
        phone: "+1 555 000 0000",
      },
    ],
    action_items: [
      { owner: "You", task: "Delete this test contact in HubSpot", due_date: null },
    ],
    deal_stage: "discovery",
    deal_notes:
      "Test sync created by Followup.ai to verify the HubSpot connection.",
    next_meeting: null,
    summary:
      "Connection test from Followup.ai. If you can see this note attached to the contact in HubSpot, the CRM write path works end to end.",
  };

  try {
    const { contactIds } = await syncToHubSpot(
      "dev-test",
      "Followup.ai — connection test",
      sample,
    );
    return NextResponse.json({ ok: true, contactIds });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "sync failed" },
      { status: 500 },
    );
  }
}
