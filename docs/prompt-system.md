# VisionScript AI — Prompt System

How AI prompts are organized so each pipeline stage is consistent, testable, and
model-agnostic. Prompts live in `src/lib/prompts/` (currently a placeholder).

> Status: **planned**. No prompts or AI calls are implemented yet (UI foundation only).

## Goals

- One prompt definition per pipeline stage.
- **Context flows forward**: each stage receives the approved output of prior
  stages, plus the global project context (audience, tone, style).
- Decoupled from any single model/provider.
- Structured, validated outputs (JSON) so the UI can render them reliably.

## Stage prompts

One prompt module per stage:

```text
src/lib/prompts/
├── index.ts          # registry: maps stage -> prompt definition
├── idea.ts           # Idea -> refined concept
├── video-plan.ts     # Idea -> plan (format, length, structure, beats)
├── script.ts         # Plan -> scene-by-scene script
├── storyboard.ts     # Script -> ordered shots
├── image-prompts.ts  # Storyboard -> per-shot image prompts
├── audio-script.ts   # Script -> voiceover + pacing + music cues
├── video-prompt.ts   # Storyboard + images -> per-shot video prompts
└── types.ts          # shared prompt/context types
```

## Prompt definition shape

Each stage exports a definition (illustrative — not yet implemented):

```ts
export interface PromptDefinition<TInput, TOutput> {
  stage: PipelineStage;          // "idea" | "video-plan" | ...
  system: string;                // role + rules + tone guidance
  buildUser: (ctx: StageContext<TInput>) => string;
  schema: ZodSchema<TOutput>;    // validates the model's structured output
}
```

`StageContext` carries forward the project context and prior artifacts:

```ts
export interface StageContext<TInput> {
  project: { audience: string; tone: string; style: string };
  previous: Record<PipelineStage, unknown>; // approved upstream outputs
  input: TInput;
}
```

## Generation flow

```text
UI action
  └─▶ POST /api/stages/[stage]/generate
        └─▶ load project + approved upstream artifacts
              └─▶ prompt registry → build system + user prompt
                    └─▶ AI provider (abstracted) → raw output
                          └─▶ validate with schema
                                └─▶ persist artifact (pending review) → return to UI
```

## Conventions

- **System prompt** = role, hard rules, and global tone/style constraints.
- **User prompt** = the concrete task + serialized upstream context.
- Always request **structured JSON**; validate before persisting.
- Keep prompts pure/deterministic to build (no I/O inside `buildUser`).
- Version prompts; regenerating a stage records which prompt version produced it.

## Provider abstraction

A thin interface (e.g. `src/lib/ai/`) wraps the model call so prompts never
import a vendor SDK directly:

```ts
interface AIProvider {
  generate(input: { system: string; user: string }): Promise<string>;
}
```

This lets us swap or A/B models without touching prompt or app code.

See [`development-roadmap.md`](./development-roadmap.md) Phase 3 for sequencing.
