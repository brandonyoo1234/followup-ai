# Followup.ai

AI-powered meeting-to-CRM sync. A sales call ends → the recording is
transcribed → Claude extracts structured data → it's pushed to HubSpot →
the rep sees a clean summary in a terminal-native command center.

> **Built terminal-native on purpose.** Dark (`#080808`), electric-green
> accent (`#00ff88`), Geist for display + JetBrains Mono for all data/labels,
> bracket-notation status badges (`[SYNCED]` `[FAILED]`), no gradients, no
> rounded corners over 6px. Think Linear × a Bloomberg terminal.

---

## Quick start

```bash
npm install
cp .env.example .env.local   # fill in what you have (works empty too)
npm run dev                  # http://localhost:3100
```

**Demo mode:** with no Supabase env set, the app runs fully browsable on
sample data — auth is bypassed and the dashboard renders seeded meetings. The
moment you add `NEXT_PUBLIC_SUPABASE_URL` + anon key, real auth and live data
take over automatically. See `lib/config.ts`.

## Tech stack

Next.js 14 (App Router) · Supabase (auth/postgres/storage) · Anthropic Claude
(`claude-sonnet-4-6`) · AssemblyAI · HubSpot · Zoom + Google Meet webhooks ·
Lemon Squeezy · Tailwind + Framer Motion · Geist + JetBrains Mono.

## The core flow

```
meeting ends → Zoom/Meet webhook → verify signature → 200 immediately
   → (async) fetch recording → AssemblyAI transcribe → delete audio
   → Claude extract + validate JSON → push to HubSpot → status: SYNCED
```

Orchestrated in `lib/pipeline/process-meeting.ts`; kicked off from
`app/api/webhooks/{zoom,meet}/route.ts`.

## Project layout

```
app/
  page.tsx                       landing (hero + live terminal + pricing)
  auth/                          sign-in (magic link + Google) + callback
  onboarding/                    3-step wizard (account → calls → CRM)
  dashboard/                     command center (mail-client list/detail)
  settings/                      manage integrations + plan
  api/
    webhooks/{zoom,meet,lemonsqueezy}/   signature-verified, process async
    integrations/{hubspot,zoom,meet}/    OAuth connect + callback
    auth/signout
lib/
  anthropic/extract.ts           extraction pipeline + strict JSON validation
  assemblyai/transcribe.ts       transcription (size cap + guards)
  hubspot/client.ts              OAuth refresh + rate-limited contact/note push
  zoom/{verify,oauth}.ts         webhook signature + token refresh + recordings
  lemonsqueezy/verify.ts         webhook signature + plan mapping
  pipeline/process-meeting.ts    transcribe → extract → sync orchestrator
  supabase/{client,server,admin} browser / RLS-scoped / service-role clients
  ratelimit.ts  logger.ts  queries.ts  types.ts  demo.ts  config.ts
supabase/migrations/0001_init.sql   schema + RLS on every table + private bucket
```

## Database

Apply `supabase/migrations/0001_init.sql` (Supabase SQL editor or
`supabase db push`). It creates `users`, `integrations`, `meetings`,
`extractions`, `syncs`, `logs`, enables **Row Level Security on every table**
(users only ever see their own rows), auto-provisions a `public.users` row on
signup, and creates a **private** `recordings` storage bucket.

## What's wired vs. what needs credentials

Everything compiles and runs today. The pieces that talk to third parties are
fully implemented but inert until you provide real keys + finish provider-side
setup:

| Area | Status |
| --- | --- |
| UI (landing, dashboard, onboarding, settings) | ✅ complete, browsable in demo mode |
| Claude extraction + JSON validation | ✅ complete (`lib/anthropic/extract.ts`) |
| Supabase schema + RLS + storage | ✅ migration ready to apply |
| Auth (magic link + Google) | ✅ needs Supabase project + Google provider enabled in Supabase |
| Zoom webhook + recording fetch | ✅ needs Zoom app + `ZOOM_*` env + webhook URL registered |
| HubSpot push | ✅ Private App token (single account) **or** public OAuth app (multi-tenant) |
| Lemon Squeezy billing | ✅ needs LS store + webhook + `LEMON_SQUEEZY_*` env |
| Google Meet capture | ⚠️ scaffolded; needs `GOOGLE_*` + Workspace Events Pub/Sub setup |

## Cost-safety & security (enforced in code)

- **Claude:** pinned to `claude-sonnet-4-6` (never Opus), `max_tokens: 1000`,
  transcripts over ~8k tokens are summarized first, 3-retry circuit breaker
  with exponential backoff, only ever called on a webhook trigger.
- **JSON safety:** Claude output is parsed + validated (`validateExtraction`)
  before *any* CRM write — invalid output throws and nothing is pushed.
- **AssemblyAI:** 500MB size cap, audio deleted from storage after
  transcription, never re-transcribes (status guard).
- **HubSpot:** ~90 req/10s throttle queue, token auto-refresh, every push
  wrapped in try/catch and logged to the `syncs` table (status before+after).
- **Webhooks:** signatures verified before processing anything (Zoom HMAC,
  Lemon Squeezy HMAC), 200 returned immediately, duplicates ignored via
  `external_id` dedupe.
- **Supabase:** RLS on all tables, service-role key server-side only, private
  recordings bucket.
- **API keys** are server-side only; only `NEXT_PUBLIC_*` reaches the browser.
- Errors log to console (dev) / `logs` table (prod); clients only ever get
  generic messages — no stack traces or upstream errors leaked.

### Production notes

- Webhooks process async via fire-and-forget. On Vercel, wrap the processing
  call in `waitUntil(...)` (or push to a queue / Supabase cron) so the function
  isn't killed before it finishes — marked with `NOTE(prod)` in the route.
- The in-memory rate limiter (`lib/ratelimit.ts`) is single-instance; swap for
  `@upstash/ratelimit` in multi-region prod (signature is compatible).
- Google Meet's Pub/Sub push handler needs OIDC JWT verification wired in
  (marked `TODO(prod)` in `app/api/webhooks/meet/route.ts`).
- `npm audit` reports advisories from transitive deps; bump within the Next 14
  line as patches land (avoid `audit fix --force`, which jumps to Next 16).
