# VisionScript AI — Database Plan

The planned persistence model for projects and pipeline artifacts.

> Status: **implemented (schema)**. The Supabase/Postgres schema now lives in
> [`supabase/migrations/0001_initial_schema.sql`](../supabase/migrations/0001_initial_schema.sql)
> with types in [`src/types/database.ts`](../src/types/database.ts). See
> [`supabase/README.md`](../supabase/README.md) for the table reference and
> relationships. The implemented schema splits the pipeline into concrete stage
> tables (`storyboards`, `image_prompts`, `audio_scripts`, `video_prompts`) plus
> a generic, versioned `generations` record — a refinement of the generic
> `artifacts` sketch described below.

## Design principles

- **One project = one pipeline run** (idea → export).
- Each pipeline stage is stored as a generic **artifact** row, so adding/removing
  stages does not require new tables.
- Artifact content is stored as JSON (`jsonb`) validated by the prompt schemas
  (see [`prompt-system.md`](./prompt-system.md)).
- Everything is scoped to a user; enforce access with row-level security.

## Entities

```text
users ──< projects ──< artifacts
                   └──< exports
```

### `users`

| Column      | Type        | Notes                          |
| ----------- | ----------- | ------------------------------ |
| id          | uuid (PK)   | From auth provider             |
| email       | text        | Unique                         |
| created_at  | timestamptz | Default now()                  |

### `projects`

| Column       | Type        | Notes                                   |
| ------------ | ----------- | --------------------------------------- |
| id           | uuid (PK)   |                                         |
| user_id      | uuid (FK)   | → users.id                              |
| title        | text        |                                         |
| idea         | text        | Original raw idea                       |
| audience     | text        | Global context (carried forward)        |
| tone         | text        | Global context                          |
| style        | text        | Global context                          |
| status       | text        | `draft` \| `in_progress` \| `completed` |
| created_at   | timestamptz |                                         |
| updated_at   | timestamptz |                                         |

### `artifacts`

One row per generated stage output (with versioning).

| Column        | Type        | Notes                                              |
| ------------- | ----------- | -------------------------------------------------- |
| id            | uuid (PK)   |                                                    |
| project_id    | uuid (FK)   | → projects.id                                      |
| stage         | text        | `idea` \| `video_plan` \| `script` \| `storyboard` \| `image_prompts` \| `audio_script` \| `video_prompt` |
| version       | int         | Increments on regenerate                           |
| status        | text        | `pending` \| `approved`                            |
| content       | jsonb       | Structured stage output                            |
| prompt_version| text        | Which prompt version produced it                   |
| created_at    | timestamptz |                                                    |

Suggested constraint: unique `(project_id, stage, version)`; mark the approved
version per stage (e.g. a partial unique index on `status = 'approved'`).

### `exports`

| Column      | Type        | Notes                                  |
| ----------- | ----------- | -------------------------------------- |
| id          | uuid (PK)   |                                        |
| project_id  | uuid (FK)   | → projects.id                          |
| format      | text        | `json` \| `markdown`                   |
| location    | text        | Storage path / URL of bundle          |
| created_at  | timestamptz |                                        |

## Stage enum

The `stage` values map 1:1 to the pipeline and the prompt registry:

```text
idea · video_plan · script · storyboard · image_prompts · audio_script · video_prompt
```

(`export` is a final bundling action recorded in `exports`, not an artifact.)

## Access control

- Enable RLS on `projects`, `artifacts`, and `exports`.
- Policy: a row is readable/writable only when its `project.user_id` matches the
  authenticated user.

## Implementation notes

- Add typed query helpers in `src/lib/supabase/` (one module per entity).
- Keep DB types in sync with prompt output schemas to avoid drift.
- Use `updated_at` triggers on `projects` for accurate sorting in the dashboard.

See [`development-roadmap.md`](./development-roadmap.md) Phases 1–2 for sequencing.
