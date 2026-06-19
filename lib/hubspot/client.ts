import { createAdminClient } from "@/lib/supabase/admin";
import type { ExtractionResult, IntegrationRow } from "@/lib/types";

const TOKEN_URL = "https://api.hubapi.com/oauth/v1/token";
const API = "https://api.hubapi.com";

// ── Rate limiting: HubSpot allows ~100 requests / 10s. ────────
const RL_MAX = 90; // leave headroom
const RL_WINDOW = 10_000;
let calls: number[] = [];

async function throttle(): Promise<void> {
  const now = Date.now();
  calls = calls.filter((t) => now - t < RL_WINDOW);
  if (calls.length >= RL_MAX) {
    const wait = RL_WINDOW - (now - calls[0]) + 50;
    await new Promise((r) => setTimeout(r, wait));
    return throttle();
  }
  calls.push(Date.now());
}

async function hsFetch(path: string, token: string, init?: RequestInit) {
  await throttle();
  return fetch(`${API}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });
}

// ── OAuth ──────────────────────────────────────────────────────

interface TokenResponse {
  access_token: string;
  refresh_token: string;
  expires_in: number;
}

export async function exchangeCodeForToken(
  code: string,
  redirectUri: string,
): Promise<TokenResponse> {
  const body = new URLSearchParams({
    grant_type: "authorization_code",
    client_id: process.env.HUBSPOT_CLIENT_ID!,
    client_secret: process.env.HUBSPOT_CLIENT_SECRET!,
    redirect_uri: redirectUri,
    code,
  });
  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });
  if (!res.ok) throw new Error(`HubSpot token exchange failed (${res.status})`);
  return res.json();
}

async function refreshAccessToken(refreshToken: string): Promise<TokenResponse> {
  const body = new URLSearchParams({
    grant_type: "refresh_token",
    client_id: process.env.HUBSPOT_CLIENT_ID!,
    client_secret: process.env.HUBSPOT_CLIENT_SECRET!,
    refresh_token: refreshToken,
  });
  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });
  if (!res.ok) throw new Error(`HubSpot token refresh failed (${res.status})`);
  return res.json();
}

/**
 * Loads the user's HubSpot integration, refreshing the access token if it is
 * expired (or within 60s of expiry) and persisting the new token.
 */
export async function getValidAccessToken(userId: string): Promise<string> {
  // Single-account mode: a Private App token (env) is used directly, bypassing
  // OAuth + refresh — the simplest path for self-hosting / MVP. Multi-tenant
  // deployments leave this unset and fall through to per-user OAuth tokens.
  const privateToken = process.env.HUBSPOT_PRIVATE_APP_TOKEN;
  if (privateToken) return privateToken;

  const admin = createAdminClient();
  const { data, error } = await admin
    .from("integrations")
    .select("*")
    .eq("user_id", userId)
    .eq("provider", "hubspot")
    .single<IntegrationRow>();

  if (error || !data) throw new Error("HubSpot not connected for this user");

  const expiresAt = data.expires_at ? new Date(data.expires_at).getTime() : 0;
  const stillValid = expiresAt - Date.now() > 60_000;
  if (stillValid) return data.access_token;

  if (!data.refresh_token) throw new Error("No HubSpot refresh token on file");
  const refreshed = await refreshAccessToken(data.refresh_token);

  await admin
    .from("integrations")
    .update({
      access_token: refreshed.access_token,
      refresh_token: refreshed.refresh_token,
      expires_at: new Date(Date.now() + refreshed.expires_in * 1000).toISOString(),
    })
    .eq("id", data.id);

  return refreshed.access_token;
}

// ── Writes ─────────────────────────────────────────────────────

/** Create (or find existing) contact, returning its HubSpot id. */
async function upsertContact(
  token: string,
  c: ExtractionResult["contacts"][number],
): Promise<string | null> {
  const properties: Record<string, string> = { firstname: c.name };
  if (c.email) properties.email = c.email;
  if (c.company) properties.company = c.company;
  if (c.title) properties.jobtitle = c.title;
  if (c.phone) properties.phone = c.phone;

  const res = await hsFetch("/crm/v3/objects/contacts", token, {
    method: "POST",
    body: JSON.stringify({ properties }),
  });

  if (res.ok) {
    const json = (await res.json()) as { id: string };
    return json.id;
  }

  // 409 = contact already exists with that email. Find and return its id.
  if (res.status === 409 && c.email) {
    const search = await hsFetch("/crm/v3/objects/contacts/search", token, {
      method: "POST",
      body: JSON.stringify({
        filterGroups: [
          {
            filters: [
              { propertyName: "email", operator: "EQ", value: c.email },
            ],
          },
        ],
        limit: 1,
      }),
    });
    if (search.ok) {
      const json = (await search.json()) as { results?: { id: string }[] };
      return json.results?.[0]?.id ?? null;
    }
  }
  throw new Error(`HubSpot contact write failed (${res.status})`);
}

/** Attach a note (the call summary + action items) to the given contacts. */
async function createNote(
  token: string,
  noteBody: string,
  contactIds: string[],
): Promise<void> {
  const associations = contactIds.map((id) => ({
    to: { id },
    types: [
      {
        associationCategory: "HUBSPOT_DEFINED",
        associationTypeId: 202, // note → contact
      },
    ],
  }));

  const res = await hsFetch("/crm/v3/objects/notes", token, {
    method: "POST",
    body: JSON.stringify({
      properties: {
        hs_note_body: noteBody,
        hs_timestamp: Date.now().toString(),
      },
      associations,
    }),
  });
  if (!res.ok) throw new Error(`HubSpot note write failed (${res.status})`);
}

function buildNoteBody(meetingTitle: string, x: ExtractionResult): string {
  const lines = [
    `<b>Followup.ai — ${meetingTitle}</b>`,
    "",
    x.summary,
    "",
    `<b>Deal stage:</b> ${x.deal_stage}`,
  ];
  if (x.deal_notes) lines.push(`<b>Notes:</b> ${x.deal_notes}`);
  if (x.next_meeting) lines.push(`<b>Next meeting:</b> ${x.next_meeting}`);
  if (x.action_items.length) {
    lines.push("", "<b>Action items:</b>");
    for (const a of x.action_items) {
      lines.push(`• ${a.task} — ${a.owner}${a.due_date ? ` (due ${a.due_date})` : ""}`);
    }
  }
  return lines.join("<br/>");
}

/**
 * Push a fully-validated extraction to HubSpot. Returns the contact ids that
 * were written. Throws on any failure so the caller can mark the sync failed.
 * NEVER call with unvalidated Claude output (use validateExtraction first).
 */
export async function syncToHubSpot(
  userId: string,
  meetingTitle: string,
  extraction: ExtractionResult,
): Promise<{ contactIds: string[] }> {
  const token = await getValidAccessToken(userId);

  const contactIds: string[] = [];
  for (const contact of extraction.contacts) {
    const id = await upsertContact(token, contact);
    if (id) contactIds.push(id);
  }

  if (contactIds.length) {
    await createNote(token, buildNoteBody(meetingTitle, extraction), contactIds);
  }

  return { contactIds };
}
