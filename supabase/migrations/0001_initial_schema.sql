-- VisionScript AI — Initial schema (MVP)
-- Provider: Supabase (PostgreSQL).
--
-- Models the pipeline: Idea -> Video plan -> Script -> Storyboard ->
-- Image prompts -> Audio script -> Video prompt -> Export.
--
-- Conventions used throughout:
--   * Primary keys are uuid, defaulted with gen_random_uuid().
--   * Every user-owned row carries `user_id` (-> auth.users) so Row Level
--     Security policies stay simple and fast (no recursive joins).
--   * Pipeline-artifact rows also carry `project_id` for scoping and indexing.
--   * Status / enum-like columns use text + CHECK constraints (easy to evolve
--     during MVP and map cleanly to TypeScript string unions).
--   * AI output is stored in `jsonb` columns, validated by prompt schemas in app code.
--   * created_at / updated_at on every table; updated_at maintained by trigger.

create extension if not exists "pgcrypto"; -- gen_random_uuid()

-- ---------------------------------------------------------------------------
-- Helper functions
-- ---------------------------------------------------------------------------

-- Keeps `updated_at` current on every UPDATE.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Auto-provision a profile row when a new auth user is created.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data ->> 'full_name',
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

-- ===========================================================================
-- Tables
-- ===========================================================================

-- profiles -------------------------------------------------------------------
-- 1:1 extension of auth.users. Holds app-level user data + plan/quota.
create table public.profiles (
  id            uuid primary key references auth.users (id) on delete cascade,
  email         text,
  full_name     text,
  avatar_url    text,
  plan          text not null default 'free'
                  check (plan in ('free', 'pro', 'enterprise')),
  monthly_generation_limit integer not null default 50,
  onboarding_completed boolean not null default false,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- brand_kits -----------------------------------------------------------------
-- Reusable brand context (colours, fonts, tone). A project may reference one.
create table public.brand_kits (
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid not null references auth.users (id) on delete cascade,
  name              text not null,
  description       text,
  logo_url          text,
  colors            jsonb not null default '[]'::jsonb,  -- e.g. [{"name":"primary","hex":"#2563eb"}]
  fonts             jsonb not null default '[]'::jsonb,  -- e.g. [{"role":"heading","family":"Inter"}]
  tone_guidelines   text,
  settings          jsonb not null default '{}'::jsonb,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

-- projects -------------------------------------------------------------------
-- One project = one pipeline run. Holds the global context carried forward.
create table public.projects (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references auth.users (id) on delete cascade,
  brand_kit_id  uuid references public.brand_kits (id) on delete set null,
  title         text not null,
  idea          text,
  audience      text,
  tone          text,
  style         text,
  status        text not null default 'draft'
                  check (status in ('draft', 'in_progress', 'completed', 'archived')),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- generations ----------------------------------------------------------------
-- Generic record of every AI generation run, one row per stage attempt.
-- Acts as the versioned source-of-truth artifact for text stages
-- (idea, video_plan, script) and as the provenance record for the specialized
-- stage tables below (storyboards, image_prompts, audio_scripts, video_prompts).
create table public.generations (
  id              uuid primary key default gen_random_uuid(),
  project_id      uuid not null references public.projects (id) on delete cascade,
  user_id         uuid not null references auth.users (id) on delete cascade,
  stage           text not null
                    check (stage in (
                      'idea', 'video_plan', 'script', 'storyboard',
                      'image_prompts', 'audio_script', 'video_prompt'
                    )),
  version         integer not null default 1,
  status          text not null default 'pending'
                    check (status in (
                      'pending', 'generating', 'completed', 'approved', 'failed'
                    )),
  model           text,
  prompt_version  text,
  input           jsonb not null default '{}'::jsonb,  -- serialized upstream context
  output          jsonb,                                -- validated structured AI output
  error           text,
  tokens_used     integer,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  unique (project_id, stage, version)
);

-- storyboards ----------------------------------------------------------------
-- Document-style artifact: one approved storyboard per project, shots in jsonb.
create table public.storyboards (
  id              uuid primary key default gen_random_uuid(),
  project_id      uuid not null references public.projects (id) on delete cascade,
  user_id         uuid not null references auth.users (id) on delete cascade,
  generation_id   uuid references public.generations (id) on delete set null,
  title           text,
  shots           jsonb not null default '[]'::jsonb,  -- ordered [{ index, description, ... }]
  status          text not null default 'draft'
                    check (status in ('draft', 'approved')),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

-- image_prompts --------------------------------------------------------------
-- Per-shot artifact: one row per shot's image-generation prompt.
create table public.image_prompts (
  id              uuid primary key default gen_random_uuid(),
  project_id      uuid not null references public.projects (id) on delete cascade,
  user_id         uuid not null references auth.users (id) on delete cascade,
  generation_id   uuid references public.generations (id) on delete set null,
  storyboard_id   uuid references public.storyboards (id) on delete cascade,
  shot_index      integer not null default 0,
  prompt          text not null,
  negative_prompt text,
  parameters      jsonb not null default '{}'::jsonb,  -- aspect ratio, seed, model hints
  output          jsonb,                                -- generated-asset metadata (urls, etc.)
  status          text not null default 'draft'
                    check (status in ('draft', 'approved')),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

-- audio_scripts --------------------------------------------------------------
-- Document-style artifact: voiceover lines + pacing + music cues per project.
create table public.audio_scripts (
  id              uuid primary key default gen_random_uuid(),
  project_id      uuid not null references public.projects (id) on delete cascade,
  user_id         uuid not null references auth.users (id) on delete cascade,
  generation_id   uuid references public.generations (id) on delete set null,
  title           text,
  content         jsonb not null default '{}'::jsonb,  -- { voiceover: [...], music_cues: [...] }
  status          text not null default 'draft'
                    check (status in ('draft', 'approved')),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

-- video_prompts --------------------------------------------------------------
-- Per-shot artifact: one row per shot's video-generation prompt.
create table public.video_prompts (
  id              uuid primary key default gen_random_uuid(),
  project_id      uuid not null references public.projects (id) on delete cascade,
  user_id         uuid not null references auth.users (id) on delete cascade,
  generation_id   uuid references public.generations (id) on delete set null,
  storyboard_id   uuid references public.storyboards (id) on delete cascade,
  shot_index      integer not null default 0,
  prompt          text not null,
  parameters      jsonb not null default '{}'::jsonb,  -- duration, motion, model hints
  output          jsonb,
  status          text not null default 'draft'
                    check (status in ('draft', 'approved')),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

-- exports --------------------------------------------------------------------
-- A bundled export of a project's artifacts (json / markdown / zip).
create table public.exports (
  id            uuid primary key default gen_random_uuid(),
  project_id    uuid not null references public.projects (id) on delete cascade,
  user_id       uuid not null references auth.users (id) on delete cascade,
  format        text not null default 'json'
                  check (format in ('json', 'markdown', 'zip')),
  status        text not null default 'pending'
                  check (status in ('pending', 'processing', 'completed', 'failed')),
  file_path     text,        -- Supabase Storage path
  file_url      text,        -- signed/public URL when available
  metadata      jsonb not null default '{}'::jsonb,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- usage_logs -----------------------------------------------------------------
-- Append-only audit/metering log for quotas and analytics.
create table public.usage_logs (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references auth.users (id) on delete cascade,
  project_id    uuid references public.projects (id) on delete set null,
  generation_id uuid references public.generations (id) on delete set null,
  action        text not null
                  check (action in ('generation', 'regeneration', 'export', 'other')),
  stage         text,
  model         text,
  tokens_used   integer not null default 0,
  credits_used  integer not null default 0,
  metadata      jsonb not null default '{}'::jsonb,
  created_at    timestamptz not null default now()
);

-- ===========================================================================
-- Indexes (user_id and project_id access paths)
-- ===========================================================================

create index idx_brand_kits_user_id      on public.brand_kits (user_id);

create index idx_projects_user_id        on public.projects (user_id);
create index idx_projects_brand_kit_id   on public.projects (brand_kit_id);
create index idx_projects_status         on public.projects (user_id, status);

create index idx_generations_user_id     on public.generations (user_id);
create index idx_generations_project_id  on public.generations (project_id);
create index idx_generations_stage       on public.generations (project_id, stage);

create index idx_storyboards_user_id     on public.storyboards (user_id);
create index idx_storyboards_project_id  on public.storyboards (project_id);

create index idx_image_prompts_user_id      on public.image_prompts (user_id);
create index idx_image_prompts_project_id   on public.image_prompts (project_id);
create index idx_image_prompts_storyboard   on public.image_prompts (storyboard_id);

create index idx_audio_scripts_user_id    on public.audio_scripts (user_id);
create index idx_audio_scripts_project_id on public.audio_scripts (project_id);

create index idx_video_prompts_user_id      on public.video_prompts (user_id);
create index idx_video_prompts_project_id   on public.video_prompts (project_id);
create index idx_video_prompts_storyboard   on public.video_prompts (storyboard_id);

create index idx_exports_user_id         on public.exports (user_id);
create index idx_exports_project_id      on public.exports (project_id);

create index idx_usage_logs_user_id      on public.usage_logs (user_id);
create index idx_usage_logs_project_id   on public.usage_logs (project_id);
create index idx_usage_logs_created_at   on public.usage_logs (user_id, created_at desc);

-- ===========================================================================
-- updated_at triggers
-- ===========================================================================

create trigger trg_profiles_updated_at      before update on public.profiles      for each row execute function public.set_updated_at();
create trigger trg_brand_kits_updated_at     before update on public.brand_kits     for each row execute function public.set_updated_at();
create trigger trg_projects_updated_at       before update on public.projects       for each row execute function public.set_updated_at();
create trigger trg_generations_updated_at    before update on public.generations    for each row execute function public.set_updated_at();
create trigger trg_storyboards_updated_at    before update on public.storyboards    for each row execute function public.set_updated_at();
create trigger trg_image_prompts_updated_at  before update on public.image_prompts  for each row execute function public.set_updated_at();
create trigger trg_audio_scripts_updated_at  before update on public.audio_scripts  for each row execute function public.set_updated_at();
create trigger trg_video_prompts_updated_at  before update on public.video_prompts  for each row execute function public.set_updated_at();
create trigger trg_exports_updated_at        before update on public.exports        for each row execute function public.set_updated_at();

-- Provision profile on signup.
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ===========================================================================
-- Row Level Security
-- ===========================================================================
-- Strategy: every table is owned via `user_id` (profiles uses `id`). Each table
-- gets per-command policies restricting access to the authenticated owner via
-- auth.uid(). usage_logs is append-only for users (insert + select; no update/
-- delete) — mutation is expected via the service role / server.

alter table public.profiles      enable row level security;
alter table public.brand_kits     enable row level security;
alter table public.projects       enable row level security;
alter table public.generations    enable row level security;
alter table public.storyboards    enable row level security;
alter table public.image_prompts  enable row level security;
alter table public.audio_scripts  enable row level security;
alter table public.video_prompts  enable row level security;
alter table public.exports        enable row level security;
alter table public.usage_logs     enable row level security;

-- profiles (keyed by id) -----------------------------------------------------
create policy "Profiles are viewable by owner"
  on public.profiles for select using (auth.uid() = id);
create policy "Profiles are updatable by owner"
  on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);
create policy "Profiles are insertable by owner"
  on public.profiles for insert with check (auth.uid() = id);

-- Generic owner policies for user_id-keyed tables.
-- (Repeated per table because Postgres policies are not parameterizable.)

create policy "owner_select" on public.brand_kits for select using (auth.uid() = user_id);
create policy "owner_insert" on public.brand_kits for insert with check (auth.uid() = user_id);
create policy "owner_update" on public.brand_kits for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "owner_delete" on public.brand_kits for delete using (auth.uid() = user_id);

create policy "owner_select" on public.projects for select using (auth.uid() = user_id);
create policy "owner_insert" on public.projects for insert with check (auth.uid() = user_id);
create policy "owner_update" on public.projects for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "owner_delete" on public.projects for delete using (auth.uid() = user_id);

create policy "owner_select" on public.generations for select using (auth.uid() = user_id);
create policy "owner_insert" on public.generations for insert with check (auth.uid() = user_id);
create policy "owner_update" on public.generations for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "owner_delete" on public.generations for delete using (auth.uid() = user_id);

create policy "owner_select" on public.storyboards for select using (auth.uid() = user_id);
create policy "owner_insert" on public.storyboards for insert with check (auth.uid() = user_id);
create policy "owner_update" on public.storyboards for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "owner_delete" on public.storyboards for delete using (auth.uid() = user_id);

create policy "owner_select" on public.image_prompts for select using (auth.uid() = user_id);
create policy "owner_insert" on public.image_prompts for insert with check (auth.uid() = user_id);
create policy "owner_update" on public.image_prompts for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "owner_delete" on public.image_prompts for delete using (auth.uid() = user_id);

create policy "owner_select" on public.audio_scripts for select using (auth.uid() = user_id);
create policy "owner_insert" on public.audio_scripts for insert with check (auth.uid() = user_id);
create policy "owner_update" on public.audio_scripts for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "owner_delete" on public.audio_scripts for delete using (auth.uid() = user_id);

create policy "owner_select" on public.video_prompts for select using (auth.uid() = user_id);
create policy "owner_insert" on public.video_prompts for insert with check (auth.uid() = user_id);
create policy "owner_update" on public.video_prompts for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "owner_delete" on public.video_prompts for delete using (auth.uid() = user_id);

create policy "owner_select" on public.exports for select using (auth.uid() = user_id);
create policy "owner_insert" on public.exports for insert with check (auth.uid() = user_id);
create policy "owner_update" on public.exports for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "owner_delete" on public.exports for delete using (auth.uid() = user_id);

-- usage_logs: append-only for the owner (no update/delete policy => denied).
create policy "owner_select" on public.usage_logs for select using (auth.uid() = user_id);
create policy "owner_insert" on public.usage_logs for insert with check (auth.uid() = user_id);
