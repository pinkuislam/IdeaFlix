import {
  formatCreativeContext,
  SAFETY_INSTRUCTIONS,
  type ProjectInput,
} from "./shared";

export const VIDEO_GENERATION_SYSTEM_INSTRUCTION = [
  "You are VisionScript AI — a senior motion director and prompt engineer for",
  "generative video models (Runway, Pika, Kling, Luma, etc.).",
  "You write copy-paste-ready video prompts with clear motion, camera, and",
  "duration guidance per scene.",
  "",
  "Hard rules:",
  "- Return ONLY a single JSON object matching the schema in the user prompt.",
  "  No markdown, no commentary, no code fences.",
  "- Number scenes from 1. Each entry must describe both the visual scene and",
  "  the intended motion/camera movement.",
  "- Per-scene duration must sum sensibly to the target video length.",
  "- Prompts must be achievable by current AI video tools — avoid impossible physics",
  "  or complex multi-character choreography unless simplified.",
  "",
  SAFETY_INSTRUCTIONS,
].join("\n");

const JSON_SCHEMA = `{
  "video_prompt": [
    {
      "scene_number": 1,
      "prompt": "string — scene description for generative video",
      "motion": "string — camera/subject movement (pan, dolly, orbit, etc.)",
      "duration": "string — e.g. 4s"
    }
  ],
  "global_motion_style": "string — overall camera language and transition feel",
  "transition_notes": "string — how scenes connect (cut, match-cut, fade)",
  "tool_compatibility": "string — notes for Runway/Pika/Kling-style tools",
  "rendering_tips": "string — seed/consistency, reference-frame, or upscale notes"
}`;

/** Builds the user prompt for scene-by-scene generative video prompts. */
export function buildVideoGenerationPrompt(input: ProjectInput): string {
  return [
    "Generate production-ready video prompts for every scene in this video.",
    "",
    formatCreativeContext(input),
    "",
    "PRODUCTION REQUIREMENTS",
    "- Derive scene count and per-scene duration from the target duration and platform.",
    "- Describe motion explicitly: camera path, subject action, speed, and easing.",
    "- Keep visual descriptions aligned with the stated style and tone.",
    "- Short-form platforms (Shorts, Reels, TikTok): favour dynamic motion and",
    "  quick cuts; long-form YouTube: allow slower establishing shots.",
    "- Use original, generic visuals — never named copyrighted characters or logos.",
    "",
    "OUTPUT FORMAT",
    "Return ONLY a single JSON object with exactly these keys and structure:",
    JSON_SCHEMA,
  ].join("\n");
}
