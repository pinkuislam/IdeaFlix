# VisionScript AI — Product Overview

VisionScript AI turns a single **idea** into a complete, export-ready video
package. It guides the user through a structured pipeline, generating each
artifact with AI and keeping everything organized in one workspace.

## The problem

Going from "I have an idea for a video" to a finished production requires many
disconnected steps and tools: scripting, shot planning, image generation,
voiceover, and video generation. Context is lost between each step and the
output is inconsistent.

## The solution

A single guided workflow where each stage builds on the previous one, so
context (tone, audience, style) carries through from idea to final export.

## The pipeline

```text
Idea ─▶ Video plan ─▶ Script ─▶ Storyboard ─▶ Image prompts ─▶ Audio script ─▶ Video prompt ─▶ Export
```

| Stage            | Input                | Output                                      |
| ---------------- | -------------------- | ------------------------------------------- |
| **Idea**         | A short concept      | Refined concept, audience, goal, tone       |
| **Video plan**   | Idea                 | Format, length, structure, key beats        |
| **Script**       | Video plan           | Scene-by-scene narrative / dialogue         |
| **Storyboard**   | Script               | Ordered shots with descriptions             |
| **Image prompts**| Storyboard           | Per-shot prompts for image generation       |
| **Audio script** | Script               | Voiceover lines, tone, pacing, music cues   |
| **Video prompt** | Storyboard + images  | Per-shot prompts for video generation       |
| **Export**       | All artifacts        | Bundled package (JSON / Markdown / assets)  |

## Target users

- **Content creators** producing short-form video at scale.
- **Marketers** turning briefs into ad/video concepts quickly.
- **Educators & storytellers** structuring explainer or narrative content.

## Principles

- **Stage-by-stage, not one giant prompt.** Each step is reviewable and editable.
- **Context flows forward.** Tone, audience, and style propagate down the chain.
- **Human in the loop.** Users approve/edit each artifact before continuing.
- **Provider-agnostic AI.** The prompt system is decoupled from any single model.

## Current status (MVP)

The project is currently a **UI foundation only**:

- Marketing site + dashboard shell (responsive, blue/teal SaaS theme).
- Reusable layout and state components (header, footer, sidebar, topbar,
  page header, empty/loading/error states).
- **No database and no AI integration yet** — these are intentionally deferred.

See [`development-roadmap.md`](./development-roadmap.md) for what comes next and
[`architecture.md`](./architecture.md) for the technical structure.
