# VisionScript AI — Feature List

Status legend: ✅ done · 🟡 in progress · ⬜ planned

## Foundation

| Feature                              | Status |
| ------------------------------------ | ------ |
| Next.js 16 App Router scaffold       | ✅     |
| Tailwind v4 + design tokens          | ✅     |
| shadcn/ui-style primitives           | ✅     |
| Blue/teal SaaS theme (light/dark)    | ✅     |
| Marketing site (header/footer/landing) | ✅   |
| Dashboard shell (sidebar/topbar)     | ✅     |
| Reusable states (empty/loading/error) | ✅    |
| Responsive / mobile layout           | ✅     |

## Pipeline features

Each stage follows the same UX pattern: **generate → review → edit → approve →
continue**.

| Stage         | MVP scope                                              | Status |
| ------------- | ----------------------------------------------------- | ------ |
| Idea          | Capture concept; AI refines audience/goal/tone        | ⬜     |
| Video plan    | Generate format, length, structure, key beats         | ⬜     |
| Script        | Scene-by-scene script from the plan                   | ⬜     |
| Storyboard    | Break script into ordered shots                       | ⬜     |
| Image prompts | Per-shot image-generation prompts                     | ⬜     |
| Audio script  | Voiceover lines + pacing + music cues                 | ⬜     |
| Video prompt  | Per-shot video-generation prompts                     | ⬜     |
| Export        | Bundle all artifacts (JSON + Markdown)                | ⬜     |

## Platform features

| Feature                          | Description                                  | Status |
| -------------------------------- | -------------------------------------------- | ------ |
| Projects                         | Group a pipeline run under a project         | ⬜     |
| Persistence                      | Save idea + all generated artifacts          | ⬜     |
| Authentication                   | User accounts and sessions                   | ⬜     |
| Versioning / regenerate          | Re-run a stage and keep history              | ⬜     |
| AI provider abstraction          | Swap models without changing app code        | ⬜     |
| Usage limits / plans             | Free vs. paid quotas                         | ⬜     |
| Asset storage                    | Store generated images/audio                 | ⬜     |

## Explicitly out of scope (for MVP)

- In-app image/audio/video **rendering** (MVP outputs prompts, not media).
- Real-time multi-user collaboration.
- Team/organization management and billing.

See [`development-roadmap.md`](./development-roadmap.md) for sequencing.
