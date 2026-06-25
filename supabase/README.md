# VisionScript AI — Database

Supabase / PostgreSQL schema for the MVP. The schema models one **project** as a
single pipeline run (Idea → Video plan → Script → Storyboard → Image prompts →
Audio script → Video prompt → Export) and scopes everything to the owning user
with Row Level Security.

## Files

| File                              | Purpose                                            |
| --------------------------------- | -------------------------------------------------- |
| `migrations/0001_initial_schema.sql` | Tables, indexes, `updated_at`/signup triggers, RLS |
| `seed.sql`                        | Demo user + populated example pipeline (local only)|

TypeScript types live in [`src/types/database.ts`](../src/types/database.ts) and
are wired into the Supabase clients in `src/lib/supabase/`.

## Tables

| Table           | Grain                          | Owner field | Key references                          |
| --------------- | ------------------------------ | ----------- | --------------------------------------- |
| `profiles`      | 1 per auth user                | `id`        | → `auth.users`                          |
| `brand_kits`    | N per user                     | `user_id`   | → `auth.users`                          |
| `projects`      | 1 per pipeline run             | `user_id`   | → `auth.users`, `brand_kits?`           |
| `generations`   | 1 per stage attempt (versioned)| `user_id`   | → `projects`                            |
| `storyboards`   | 1 document per project         | `user_id`   | → `projects`, `generations?`            |
| `image_prompts` | 1 per shot                     | `user_id`   | → `projects`, `storyboards?`, `generations?` |
| `audio_scripts` | 1 document per project         | `user_id`   | → `projects`, `generations?`            |
| `video_prompts` | 1 per shot                     | `user_id`   | → `projects`, `storyboards?`, `generations?` |
| `exports`       | N per project                  | `user_id`   | → `projects`                            |
| `usage_logs`    | append-only events             | `user_id`   | → `projects?`, `generations?`           |

## Relationships

```text
auth.users
  └─ profiles            (1:1, profiles.id = auth.users.id)
  └─ brand_kits          (1:N)
  └─ projects            (1:N)        projects.brand_kit_id → brand_kits (optional)
        └─ generations   (1:N, versioned per stage)   unique(project_id, stage, version)
        └─ storyboards   (1:N, normally one approved)  → generations (provenance)
        │     └─ image_prompts  (1:N per shot)         → storyboards, generations
        │     └─ video_prompts  (1:N per shot)         → storyboards, generations
        └─ audio_scripts (1:N, normally one approved)  → generations
        └─ exports       (1:N)
        └─ usage_logs    (1:N, also direct from user)
```

Notes:

- **`generations` is the generic, versioned artifact record** for every stage
  (it carries the raw validated `output` JSONB). The specialized tables
  (`storyboards`, `image_prompts`, `audio_scripts`, `video_prompts`) hold the
  approved, query-friendly representation and link back via `generation_id` for
  provenance. Text-only stages (`idea`, `video_plan`, `script`) live solely in
  `generations`.
- `user_id` is **denormalized onto every owned row** so RLS policies are a flat
  `auth.uid() = user_id` check — no joins, fast, and index-backed.
- Deleting a project cascades to its generations and artifacts. Deleting a
  brand kit sets `projects.brand_kit_id` to NULL (projects survive).

## Status / enum-like fields

Implemented as `text` + `CHECK` (map to string unions in TypeScript):

- `profiles.plan`: `free | pro | enterprise`
- `projects.status`: `draft | in_progress | completed | archived`
- `generations.stage`: `idea | video_plan | script | storyboard | image_prompts | audio_script | video_prompt`
- `generations.status`: `pending | generating | completed | approved | failed`
- artifact `status` (storyboards/image_prompts/audio_scripts/video_prompts): `draft | approved`
- `exports.format`: `json | markdown | zip`; `exports.status`: `pending | processing | completed | failed`
- `usage_logs.action`: `generation | regeneration | export | other`

## Row Level Security

RLS is enabled on all tables. Owners get full CRUD via `auth.uid() = user_id`
(`= id` for `profiles`). `usage_logs` is **append-only** for users (select +
insert only; updates/deletes require the service role). New auth users get a
`profiles` row automatically via the `on_auth_user_created` trigger.

## Applying

With the Supabase CLI (recommended for local dev):

```bash
supabase start          # boots local Postgres + Auth
supabase db reset       # applies migrations, then seed.sql
```

Or apply the migration directly against any Postgres/Supabase database:

```bash
psql "$DATABASE_URL" -f supabase/migrations/0001_initial_schema.sql
```

> `seed.sql` inserts a demo user directly into `auth.users` and is for **local
> development only** — never run it against production.

## Regenerating types

The hand-written types in `src/types/database.ts` mirror the migration. To
replace them with generated ones later:

```bash
supabase gen types typescript --local > src/types/database.ts
```
