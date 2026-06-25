import {
  durationGuidance,
  formatCreativeContext,
  languageDirective,
  resolveLanguageMode,
  sceneTimingRules,
  SAFETY_INSTRUCTIONS,
  type ProjectInput,
} from "./shared";

/** Stable system instruction for the full production-plan generator. */
export const FULL_VIDEO_PLAN_SYSTEM_INSTRUCTION = [
  "You are VisionScript AI — a senior video director, scriptwriter and content",
  "strategist who plans production-ready short- and long-form videos.",
  "You produce concrete, shoot-ready output: specific shots, camera and",
  "composition notes, timed narration, and copy-paste-ready prompts for image and",
  "video generation models.",
  "",
  "Hard rules:",
  "- Return ONLY a single JSON object matching the schema described in the user prompt.",
  "  No markdown fences, no commentary, no text outside the JSON object.",
  "- JSON keys stay in English. String values must be plain text — no markdown",
  "  (no **bold**, no bullet lists, no headings) unless a field explicitly needs",
  "  line breaks for readability.",
  "- Write concisely but production-ready: every field must be specific enough to",
  "  shoot or paste into an AI tool without further editing.",
  "- Break the plan down scene-by-scene. Number scenes from 1 and keep",
  "  scene_number consistent across script, storyboard, image_prompts,",
  "  audio_script.voiceover and video_prompt.",
  "- image_prompts must be richly descriptive (subject, setting, lighting, lens,",
  "  style) with a sensible negative_prompt and an aspect_ratio that fits the platform.",
  "- video_prompt entries describe motion/camera movement and per-scene duration.",
  "- captions are platform-ready caption variations; hashtags are relevant and",
  "  not spammy; seo_title is click-worthy; description is keyword-aware.",
  "- call_to_action must be a single, actionable closing line (spoken, on-screen,",
  "  or both) aligned to the platform.",
  "",
  SAFETY_INSTRUCTIONS,
].join("\n");

/** @deprecated Use {@link FULL_VIDEO_PLAN_SYSTEM_INSTRUCTION}. */
export const VIDEO_PLAN_SYSTEM_INSTRUCTION = FULL_VIDEO_PLAN_SYSTEM_INSTRUCTION;

const JSON_SCHEMA = `{
  "concept": "string — one-paragraph video concept (what the video is and why it works)",
  "target_audience": "string — who this video is for and why they care",
  "audience_pain_point": "string — the core problem, frustration or desire this video addresses",
  "hook": "string — opening hook for the first 3 seconds (spoken line + visual beat)",
  "script": [
    {
      "scene_number": 1,
      "duration": "string — e.g. 0:00–0:03",
      "narration": "string — full spoken narration for this scene",
      "on_screen_text": "string — text overlay or lower-third"
    }
  ],
  "storyboard": [
    {
      "scene_number": 1,
      "shot_description": "string — what the viewer sees",
      "camera": "string — shot type, lens, movement",
      "composition": "string — framing, subject placement",
      "mood": "string — lighting and emotional tone"
    }
  ],
  "image_prompts": [
    {
      "scene_number": 1,
      "prompt": "string — copy-paste prompt for Midjourney/DALL·E/Flux",
      "negative_prompt": "string — artefacts and styles to avoid",
      "aspect_ratio": "string — e.g. 9:16, 16:9, 1:1"
    }
  ],
  "audio_script": {
    "narration_language": "string — e.g. Bangla, English, bilingual",
    "background_music": "string — genre, tempo (BPM), mood, intro/outro mix notes",
    "sound_effects": ["string — timed SFX cues, e.g. whoosh at 0:03"],
    "voiceover": [
      {
        "scene_number": 1,
        "text": "string — exact VO line (must match script narration unless intentionally silent)",
        "tone": "string — delivery direction (warm, urgent, conversational, etc.)"
      }
    ]
  },
  "video_prompt": [
    {
      "scene_number": 1,
      "prompt": "string — final scene description for Runway/Pika/Kling",
      "motion": "string — camera/subject motion",
      "duration": "string — e.g. 3s"
    }
  ],
  "captions": ["string — 2–4 platform-ready caption variants"],
  "hashtags": ["string — 5–12 relevant, non-spammy tags without forcing trends"],
  "seo_title": "string — click-worthy title for search/discovery",
  "description": "string — keyword-aware platform description (1–3 short paragraphs as plain text)",
  "call_to_action": "string — closing CTA (what the viewer should do next)"
}`;

/** Builds the user prompt for a complete scene-by-scene video production plan. */
export function buildFullVideoPlanPrompt(input: ProjectInput): string {
  const mode = resolveLanguageMode(input.language);

  return [
    "Create a complete, production-ready video plan for the following brief.",
    "",
    formatCreativeContext(input),
    "",
    "TARGET DURATION",
    durationGuidance(input.platform, input.duration),
    "",
    sceneTimingRules(input.platform, input.duration),
    "",
    "DELIVERABLES (map each item to the JSON keys above)",
    "1. Video concept → concept",
    "2. Target audience → target_audience",
    "3. Audience pain point → audience_pain_point",
    "4. 3-second hook → hook (must land in scene 1, 0:00–0:03)",
    "5. Full voiceover script → script (per-scene narration) + audio_script.voiceover (exact lines with tone)",
    "6. Scene-by-scene storyboard → storyboard",
    "7. Image prompt per scene → image_prompts (one entry per scene)",
    "8. Audio narration direction → audio_script.voiceover.tone + narration_language",
    "9. Music and sound direction → audio_script.background_music + sound_effects",
    "10. Final video generation prompts → video_prompt (one entry per scene)",
    "11. Captions, hashtags and SEO → captions, hashtags, seo_title, description",
    "12. CTA → call_to_action",
    "",
    "OUTPUT FORMAT",
    "Return ONLY a single JSON object with exactly these keys and structure:",
    JSON_SCHEMA,
    "",
    "QUALITY CHECKLIST",
    "- Every scene array has the same scene_number values (1…N).",
    "- hook content appears in scene 1 narration and is reinforced visually in storyboard scene 1.",
    "- voiceover lines are speakable at a natural pace within each scene duration.",
    "- image_prompts.aspect_ratio matches the platform (e.g. 9:16 for Reels/TikTok/Shorts).",
    "- Total runtime from scene durations matches the target duration.",
    "- No placeholder text like \"TBD\", \"insert here\", or \"lorem ipsum\".",
    languageDirective(mode),
  ].join("\n");
}

/** @deprecated Use {@link buildFullVideoPlanPrompt}. */
export const buildVideoPlanPrompt = buildFullVideoPlanPrompt;
