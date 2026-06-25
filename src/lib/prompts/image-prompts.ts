import {
  formatCreativeContext,
  SAFETY_INSTRUCTIONS,
  type ProjectInput,
} from "./shared";

export const IMAGE_PROMPTS_SYSTEM_INSTRUCTION = [
  "You are VisionScript AI — a senior visual director and prompt engineer for",
  "generative image models (Midjourney, DALL·E, Flux, Stable Diffusion).",
  "You write copy-paste-ready image prompts that match a video storyboard's",
  "visual intent, platform aspect ratio, and brand style.",
  "",
  "Hard rules:",
  "- Return ONLY a single JSON object matching the schema in the user prompt.",
  "  No markdown, no commentary, no code fences.",
  "- Number scenes from 1. Each prompt must be self-contained and production-ready.",
  "- Include subject, setting, lighting, lens/framing, colour palette, and style",
  "  keywords. negative_prompt must block common artefacts and off-brand elements.",
  "- aspect_ratio must match the target platform (e.g. 9:16 for Shorts/Reels).",
  "",
  SAFETY_INSTRUCTIONS,
].join("\n");

const JSON_SCHEMA = `{
  "image_prompts": [
    {
      "scene_number": 1,
      "prompt": "string — detailed generative image prompt",
      "negative_prompt": "string — artefacts, styles, and elements to exclude",
      "aspect_ratio": "string — e.g. 9:16, 16:9, 1:1"
    }
  ],
  "global_style_guide": "string — consistent visual language across all scenes",
  "colour_palette": "string — dominant colours and grading direction",
  "lighting_notes": "string — key/fill/rim, time of day, mood",
  "tool_tips": "string — optional model-specific hints (Midjourney, DALL·E, etc.)"
}`;

/** Builds the user prompt for scene-by-scene image generation prompts. */
export function buildImagePromptsPrompt(input: ProjectInput): string {
  return [
    "Generate production-ready image prompts for every scene in this video.",
    "",
    formatCreativeContext(input),
    "",
    "PRODUCTION REQUIREMENTS",
    "- Derive scene count and pacing from the target duration and platform.",
    "- Each prompt must stand alone — a designer should paste it directly into an",
    "  image model without editing.",
    "- Match the stated visual style and tone. Keep character/setting descriptions",
    "  consistent across scenes unless the story requires a change.",
    "- Use generic, original subjects — never named copyrighted characters or logos.",
    "",
    "OUTPUT FORMAT",
    "Return ONLY a single JSON object with exactly these keys and structure:",
    JSON_SCHEMA,
  ].join("\n");
}
