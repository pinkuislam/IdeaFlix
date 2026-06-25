# VisionScript AI — Development Roadmap

A phased plan from the current UI foundation to a working pipeline. Phases are
sequential; each builds on the previous one.

## Phase 0 — UI foundation ✅ (current)

- App Router scaffold, Tailwind v4, design tokens.
- shadcn-style primitives: `button`, `card`, `badge`, `skeleton`, `separator`.
- Layout: `MarketingHeader`, `MarketingFooter`, `DashboardShell`, `Sidebar`,
  `Topbar`.
- Shared states: `PageHeader`, `EmptyState`, `LoadingState`, `ErrorState`.
- Blue/teal responsive theme. **No DB, no AI.**

## Phase 1 — Data layer

- Choose/confirm provider (Supabase planned — see [`database-plan.md`](./database-plan.md)).
- Define schema: `projects`, `stages`/`artifacts`, `users`.
- Add typed data-access helpers in `src/lib/`.
- Wire dashboard lists to real data (replace empty states).

## Phase 2 — Authentication

- User sign-up / sign-in / session handling.
- Scope projects to the authenticated user (row-level security).
- Protect `(dashboard)` routes.

## Phase 3 — Prompt system + AI integration

- Implement the prompt registry in `src/lib/prompts/` (see [`prompt-system.md`](./prompt-system.md)).
- Add an AI provider abstraction (single interface, swappable model).
- Route handlers under `src/app/api/` for stage generation.
- First end-to-end stage: **Idea → Video plan**.

## Phase 4 — Full pipeline

Build remaining stages in order, reusing the generate/review/edit/approve UX:

1. Script
2. Storyboard
3. Image prompts
4. Audio script
5. Video prompt

- Persist each artifact; allow regenerate with history.

## Phase 5 — Export

- Bundle all stage artifacts into a downloadable package (JSON + Markdown).
- Per-stage copy/export actions.

## Phase 6 — Polish & limits

- Usage quotas and plan gating.
- Asset storage for any generated media.
- Error/retry handling, observability, and rate limiting.

## Definition of MVP done

A signed-in user can take **one idea** through every pipeline stage, edit each
artifact, and **export** the result — persisted to the database.
