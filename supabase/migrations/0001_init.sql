-- ─────────────────────────────────────────────────────────────
-- Followup.ai — initial schema
-- Row Level Security is enabled on EVERY table. Users can only
-- read/write their own data. The service-role key (used in webhook
-- processors) bypasses RLS and is the only way background jobs write
-- on behalf of a user.
-- ─────────────────────────────────────────────────────────────

-- Enums ---------------------------------------------------------
create type plan_t as enum ('free', 'starter', 'pro', 'team');
create type meeting_status_t as enum (
  'received', 'transcribing', 'extracting', 'syncing', 'synced', 'failed'
);
create type sync_status_t as enum ('pending', 'synced', 'failed');
create type integration_provider_t as enum ('zoom', 'meet', 'hubspot');

-- users ---------------------------------------------------------
-- Mirrors auth.users; holds billing + plan state.
create table public.users (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  plan plan_t not null default 'free',
  lemon_squeezy_id text,
  created_at timestamptz not null default now()
);

-- integrations --------------------------------------------------
create table public.integrations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  provider integration_provider_t not null,
  access_token text not null,
  refresh_token text,
  expires_at timestamptz,
  -- Provider-side account/user id (e.g. Zoom account_id|host_id, Meet workspace
  -- user). Lets webhook processors map an inbound event back to OUR user.
  external_account_id text,
  created_at timestamptz not null default now(),
  unique (user_id, provider)
);

create index integrations_external_idx
  on public.integrations (provider, external_account_id);

-- meetings ------------------------------------------------------
create table public.meetings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  title text not null default 'Untitled meeting',
  transcript_url text,
  raw_transcript text,
  status meeting_status_t not null default 'received',
  meeting_at timestamptz,
  external_id text, -- dedupe key from Zoom/Meet so we never double-process
  created_at timestamptz not null default now(),
  unique (user_id, external_id)
);

create index meetings_user_created_idx
  on public.meetings (user_id, created_at desc);

-- extractions ---------------------------------------------------
create table public.extractions (
  id uuid primary key default gen_random_uuid(),
  meeting_id uuid not null references public.meetings (id) on delete cascade,
  contacts jsonb not null default '[]'::jsonb,
  action_items jsonb not null default '[]'::jsonb,
  deal_updates jsonb not null default '{}'::jsonb,
  summary text not null default '',
  created_at timestamptz not null default now(),
  unique (meeting_id)
);

-- syncs ---------------------------------------------------------
create table public.syncs (
  id uuid primary key default gen_random_uuid(),
  meeting_id uuid not null references public.meetings (id) on delete cascade,
  crm text not null default 'hubspot',
  status sync_status_t not null default 'pending',
  hubspot_contact_ids text[],
  error_log text,
  created_at timestamptz not null default now()
);

create index syncs_meeting_idx on public.syncs (meeting_id, created_at desc);

-- logs (prod error logging) ------------------------------------
create table public.logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users (id) on delete set null,
  level text not null default 'error',
  scope text,
  message text not null,
  context jsonb,
  created_at timestamptz not null default now()
);

-- ── Row Level Security ─────────────────────────────────────────
alter table public.users enable row level security;
alter table public.integrations enable row level security;
alter table public.meetings enable row level security;
alter table public.extractions enable row level security;
alter table public.syncs enable row level security;
alter table public.logs enable row level security;

-- users: only your own row
create policy "users self read" on public.users
  for select using (auth.uid() = id);
create policy "users self update" on public.users
  for update using (auth.uid() = id);

-- integrations: only your own
create policy "integrations self all" on public.integrations
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- meetings: only your own
create policy "meetings self all" on public.meetings
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- extractions: only for meetings you own
create policy "extractions self read" on public.extractions
  for select using (
    exists (
      select 1 from public.meetings m
      where m.id = extractions.meeting_id and m.user_id = auth.uid()
    )
  );

-- syncs: only for meetings you own
create policy "syncs self read" on public.syncs
  for select using (
    exists (
      select 1 from public.meetings m
      where m.id = syncs.meeting_id and m.user_id = auth.uid()
    )
  );

-- logs: only your own
create policy "logs self read" on public.logs
  for select using (auth.uid() = user_id);

-- ── Auto-provision a public.users row on signup ───────────────
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.users (id, email)
  values (new.id, new.email)
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ── Private storage bucket for call recordings ────────────────
-- Audio is deleted after transcription; bucket is private so there
-- are never public URLs for recordings.
insert into storage.buckets (id, name, public)
values ('recordings', 'recordings', false)
on conflict (id) do nothing;

-- Owners can manage objects under their own user-id prefix:
--   recordings/<user_id>/<meeting_id>.<ext>
create policy "recordings owner read" on storage.objects
  for select using (
    bucket_id = 'recordings'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
create policy "recordings owner write" on storage.objects
  for insert with check (
    bucket_id = 'recordings'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
create policy "recordings owner delete" on storage.objects
  for delete using (
    bucket_id = 'recordings'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
