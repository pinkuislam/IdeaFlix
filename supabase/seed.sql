-- VisionScript AI — Seed data (local development only).
--
-- Runs after migrations on `supabase db reset`. Creates one demo auth user and
-- a fully populated example pipeline so the dashboard has something to render.
-- Idempotent: safe to run multiple times.
--
-- WARNING: This inserts directly into auth.users with a fixed UUID. Intended for
-- local Supabase only — never run against a production project.

do $$
declare
  demo_user_id   uuid := '00000000-0000-0000-0000-000000000001';
  demo_brand_id  uuid := '00000000-0000-0000-0000-0000000000b1';
  demo_project_id uuid := '00000000-0000-0000-0000-0000000000a1';
  demo_storyboard_id uuid := '00000000-0000-0000-0000-0000000000c1';
  gen_storyboard_id uuid := '00000000-0000-0000-0000-0000000000d1';
begin
  -- Demo auth user (minimal columns required by GoTrue for local dev).
  insert into auth.users (id, instance_id, aud, role, email, encrypted_password,
                          email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
                          created_at, updated_at)
  values (
    demo_user_id,
    '00000000-0000-0000-0000-000000000000',
    'authenticated',
    'authenticated',
    'demo@visionscript.ai',
    crypt('password123', gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{"full_name":"Demo Creator"}'::jsonb,
    now(),
    now()
  )
  on conflict (id) do nothing;

  -- The on_auth_user_created trigger creates the profile; nudge plan fields.
  update public.profiles
     set plan = 'agency',
         role = 'admin',
         monthly_generation_limit = 999999,
         onboarding_completed = true
   where id = demo_user_id;

  -- Brand kit.
  insert into public.brand_kits (id, user_id, name, description, colors, fonts, tone_guidelines)
  values (
    demo_brand_id, demo_user_id, 'Acme Default',
    'Default brand kit for demo content.',
    '[{"name":"primary","hex":"#2563eb"},{"name":"accent","hex":"#14b8a6"}]'::jsonb,
    '[{"role":"heading","family":"Inter"},{"role":"body","family":"Inter"}]'::jsonb,
    'Friendly, energetic, concise. Avoid jargon.'
  )
  on conflict (id) do nothing;

  -- Project (a completed pipeline run).
  insert into public.projects (id, user_id, brand_kit_id, title, idea, audience, tone, style, status)
  values (
    demo_project_id, demo_user_id, demo_brand_id,
    'Launch teaser for SaaS app',
    'A 30s teaser introducing our note-taking app to busy professionals.',
    'Busy knowledge workers, 25-45',
    'Confident and upbeat',
    'Modern, clean, bold typography',
    'in_progress'
  )
  on conflict (id) do nothing;

  -- A storyboard generation (provenance) + the storyboard artifact.
  insert into public.generations (id, project_id, user_id, stage, version, status, model, prompt_version, input, output)
  values (
    gen_storyboard_id, demo_project_id, demo_user_id, 'storyboard', 1, 'approved',
    'gpt-x', 'storyboard@v1',
    '{"script_ref":"approved"}'::jsonb,
    '{"shots":[{"index":0,"description":"Open on a cluttered desk"},{"index":1,"description":"App appears, desk clears"}]}'::jsonb
  )
  on conflict (id) do nothing;

  insert into public.storyboards (id, project_id, user_id, generation_id, title, shots, status)
  values (
    demo_storyboard_id, demo_project_id, demo_user_id, gen_storyboard_id,
    'Teaser storyboard',
    '[{"index":0,"description":"Open on a cluttered desk, person looking stressed"},{"index":1,"description":"App UI appears; desk visually declutters"}]'::jsonb,
    'approved'
  )
  on conflict (id) do nothing;

  -- Per-shot image prompts tied to the storyboard.
  insert into public.image_prompts (project_id, user_id, generation_id, storyboard_id, shot_index, prompt, negative_prompt, parameters, status)
  values
    (demo_project_id, demo_user_id, gen_storyboard_id, demo_storyboard_id, 0,
     'Cluttered modern desk, stressed professional, cinematic lighting, shallow depth of field',
     'lowres, watermark, text', '{"aspect_ratio":"16:9"}'::jsonb, 'approved'),
    (demo_project_id, demo_user_id, gen_storyboard_id, demo_storyboard_id, 1,
     'Clean minimal desk with glowing app UI floating above, bright airy lighting',
     'clutter, messy', '{"aspect_ratio":"16:9"}'::jsonb, 'draft')
  on conflict do nothing;

  -- Audio script document.
  insert into public.audio_scripts (project_id, user_id, title, content, status)
  values (
    demo_project_id, demo_user_id, 'Teaser VO',
    '{"voiceover":[{"shot":0,"line":"Drowning in notes?"},{"shot":1,"line":"Meet the calm in the chaos."}],"music_cues":[{"at":"0s","cue":"soft build"}]}'::jsonb,
    'draft'
  )
  on conflict do nothing;

  -- Usage log entries for metering.
  insert into public.usage_logs (user_id, project_id, generation_id, action, stage, model, tokens_used, credits_used)
  values (demo_user_id, demo_project_id, gen_storyboard_id, 'generation', 'storyboard', 'gpt-x', 1240, 1)
  on conflict do nothing;
end $$;
