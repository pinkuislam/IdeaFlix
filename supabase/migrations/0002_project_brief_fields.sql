-- VisionScript AI — Add creative-brief fields to projects.
--
-- The MVP `projects` table captured only a few context columns (idea, audience,
-- tone, style). The project-management UI collects a richer brief, so this
-- migration adds the remaining fields. All new columns are nullable so existing
-- rows stay valid; enum-like columns use text + CHECK to mirror the app's Zod
-- schemas (kept intentionally in sync — see src/lib/projects/schema.ts).

alter table public.projects
  add column if not exists topic                text,
  add column if not exists video_type           text,
  add column if not exists platform             text,
  add column if not exists duration             text,
  add column if not exists language             text,
  add column if not exists special_instructions text;

-- Enum-like CHECK constraints (allow NULL; values mirror the Zod enums).
alter table public.projects
  add constraint projects_video_type_check
    check (
      video_type is null
      or video_type in (
        'explainer', 'tutorial', 'promo', 'advertisement',
        'social', 'vlog', 'product_demo', 'educational', 'other'
      )
    );

alter table public.projects
  add constraint projects_platform_check
    check (
      platform is null
      or platform in (
        'youtube', 'youtube_shorts', 'tiktok', 'instagram',
        'facebook', 'linkedin', 'twitter', 'other'
      )
    );
