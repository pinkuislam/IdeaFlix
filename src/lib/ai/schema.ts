import { z } from "zod";

/**
 * Schemas for the Gemini video-plan generation engine.
 *
 * Two concerns live here, kept deliberately together so they cannot drift:
 *   1. `generateInputSchema` — validates the request body / action overrides.
 *   2. `videoPlanSchema` — validates the *structured* plan returned by Gemini,
 *      and `geminiResponseSchema` mirrors it as an OpenAPI-subset schema that we
 *      hand to the model so it emits JSON in exactly this shape.
 *
 * If you change one of the output schemas, change the other to match.
 */

// --- Request input (overrides over the stored project brief) ----------------
// Every field is optional: the project row is the source of truth, the body may
// only refine it. Validated so a malformed client payload fails fast with 400.
export const generateInputSchema = z
  .object({
    title: z.string().trim().min(1).max(200),
    topic: z.string().trim().min(1).max(4000),
    video_type: z.string().trim().max(60),
    platform: z.string().trim().max(60),
    duration: z.string().trim().max(60),
    language: z.string().trim().max(60),
    tone: z.string().trim().max(120),
    audience: z.string().trim().max(200),
    style: z.string().trim().max(200),
    special_instructions: z.string().trim().max(4000),
    // When true, force a brand-new version even if a plan already exists.
    regenerate: z.boolean(),
  })
  .partial();

export type GenerateInput = z.infer<typeof generateInputSchema>;

// --- Structured output (the video production plan) --------------------------

const scriptScene = z.object({
  scene_number: z.number().int(),
  duration: z.string(),
  narration: z.string(),
  on_screen_text: z.string(),
});

const storyboardShot = z.object({
  scene_number: z.number().int(),
  shot_description: z.string(),
  camera: z.string(),
  composition: z.string(),
  mood: z.string(),
});

const imagePrompt = z.object({
  scene_number: z.number().int(),
  prompt: z.string(),
  negative_prompt: z.string(),
  aspect_ratio: z.string(),
});

const voiceoverLine = z.object({
  scene_number: z.number().int(),
  text: z.string(),
  tone: z.string(),
});

const audioScript = z.object({
  narration_language: z.string(),
  background_music: z.string(),
  sound_effects: z.array(z.string()),
  voiceover: z.array(voiceoverLine),
});

const videoPromptScene = z.object({
  scene_number: z.number().int(),
  prompt: z.string(),
  motion: z.string(),
  duration: z.string(),
});

export const videoPlanSchema = z.object({
  concept: z.string(),
  target_audience: z.string(),
  audience_pain_point: z.string().default(""),
  hook: z.string(),
  script: z.array(scriptScene),
  storyboard: z.array(storyboardShot),
  image_prompts: z.array(imagePrompt),
  audio_script: audioScript,
  video_prompt: z.array(videoPromptScene),
  captions: z.array(z.string()),
  hashtags: z.array(z.string()),
  seo_title: z.string(),
  description: z.string(),
  call_to_action: z.string().default(""),
});

export type VideoPlan = z.infer<typeof videoPlanSchema>;

// --- Gemini response schema (OpenAPI subset) --------------------------------
// Mirrors `videoPlanSchema`. Gemini's structured-output mode uses uppercase
// type names and supports `propertyOrdering` to stabilise key order.
export const geminiResponseSchema = {
  type: "OBJECT",
  properties: {
    concept: { type: "STRING" },
    target_audience: { type: "STRING" },
    audience_pain_point: { type: "STRING" },
    hook: { type: "STRING" },
    script: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          scene_number: { type: "INTEGER" },
          duration: { type: "STRING" },
          narration: { type: "STRING" },
          on_screen_text: { type: "STRING" },
        },
        required: ["scene_number", "duration", "narration", "on_screen_text"],
        propertyOrdering: [
          "scene_number",
          "duration",
          "narration",
          "on_screen_text",
        ],
      },
    },
    storyboard: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          scene_number: { type: "INTEGER" },
          shot_description: { type: "STRING" },
          camera: { type: "STRING" },
          composition: { type: "STRING" },
          mood: { type: "STRING" },
        },
        required: [
          "scene_number",
          "shot_description",
          "camera",
          "composition",
          "mood",
        ],
        propertyOrdering: [
          "scene_number",
          "shot_description",
          "camera",
          "composition",
          "mood",
        ],
      },
    },
    image_prompts: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          scene_number: { type: "INTEGER" },
          prompt: { type: "STRING" },
          negative_prompt: { type: "STRING" },
          aspect_ratio: { type: "STRING" },
        },
        required: ["scene_number", "prompt", "negative_prompt", "aspect_ratio"],
        propertyOrdering: [
          "scene_number",
          "prompt",
          "negative_prompt",
          "aspect_ratio",
        ],
      },
    },
    audio_script: {
      type: "OBJECT",
      properties: {
        narration_language: { type: "STRING" },
        background_music: { type: "STRING" },
        sound_effects: { type: "ARRAY", items: { type: "STRING" } },
        voiceover: {
          type: "ARRAY",
          items: {
            type: "OBJECT",
            properties: {
              scene_number: { type: "INTEGER" },
              text: { type: "STRING" },
              tone: { type: "STRING" },
            },
            required: ["scene_number", "text", "tone"],
            propertyOrdering: ["scene_number", "text", "tone"],
          },
        },
      },
      required: [
        "narration_language",
        "background_music",
        "sound_effects",
        "voiceover",
      ],
      propertyOrdering: [
        "narration_language",
        "background_music",
        "sound_effects",
        "voiceover",
      ],
    },
    video_prompt: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          scene_number: { type: "INTEGER" },
          prompt: { type: "STRING" },
          motion: { type: "STRING" },
          duration: { type: "STRING" },
        },
        required: ["scene_number", "prompt", "motion", "duration"],
        propertyOrdering: ["scene_number", "prompt", "motion", "duration"],
      },
    },
    captions: { type: "ARRAY", items: { type: "STRING" } },
    hashtags: { type: "ARRAY", items: { type: "STRING" } },
    seo_title: { type: "STRING" },
    description: { type: "STRING" },
    call_to_action: { type: "STRING" },
  },
  required: [
    "concept",
    "target_audience",
    "audience_pain_point",
    "hook",
    "script",
    "storyboard",
    "image_prompts",
    "audio_script",
    "video_prompt",
    "captions",
    "hashtags",
    "seo_title",
    "description",
    "call_to_action",
  ],
  propertyOrdering: [
    "concept",
    "target_audience",
    "audience_pain_point",
    "hook",
    "script",
    "storyboard",
    "image_prompts",
    "audio_script",
    "video_prompt",
    "captions",
    "hashtags",
    "seo_title",
    "description",
    "call_to_action",
  ],
} as const;
