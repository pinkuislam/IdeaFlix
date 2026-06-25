/**
 * Shared prompt-building utilities for VisionScript AI templates.
 *
 * Plain string helpers with no server or AI dependencies — safe to unit-test
 * in isolation.
 */

/** Project brief fields carried into every prompt template. */
export type ProjectInput = {
  title?: string | null;
  topic?: string | null;
  idea?: string | null;
  video_type?: string | null;
  platform?: string | null;
  duration?: string | null;
  language?: string | null;
  tone?: string | null;
  audience?: string | null;
  style?: string | null;
  special_instructions?: string | null;
};

/** @deprecated Use {@link ProjectInput} — kept for existing imports. */
export type VideoBrief = ProjectInput;

type LanguageMode = "bn" | "en" | "bilingual";

/**
 * Maps a free-text language value onto a narration directive. Bangla and
 * English are first-class; anything explicitly mixed becomes bilingual.
 */
export function resolveLanguageMode(language?: string | null): LanguageMode {
  const value = (language ?? "").trim().toLowerCase();
  if (!value) return "en";

  const mentionsBangla = /(bn|bangla|bengali|বাংলা)/.test(value);
  const mentionsEnglish = /(en|english)/.test(value);

  if (mentionsBangla && mentionsEnglish) return "bilingual";
  if (mentionsBangla) return "bn";
  return "en";
}

export function languageDirective(mode: LanguageMode): string {
  switch (mode) {
    case "bn":
      return [
        "Write all viewer-facing copy in natural, fluent Bangla (বাংলা): narration,",
        "on-screen text, voiceover, captions, hashtags, SEO title and description.",
        "Use authentic Bangla phrasing, not transliteration. Widely-recognised English",
        "brand/product/technical terms may stay in English where that reads naturally.",
        "Keep every JSON key in English.",
      ].join(" ");
    case "bilingual":
      return [
        "Produce bilingual Bangla + English copy. Lead with Bangla for narration,",
        "voiceover and captions, and add a concise English line where it aids reach.",
        "Hashtags should mix popular Bangla and English tags. Keep every JSON key in English.",
      ].join(" ");
    default:
      return [
        "Write all viewer-facing copy in clear, idiomatic English.",
        "Keep every JSON key in English.",
      ].join(" ");
  }
}

/**
 * Per-platform formatting guidance: aspect ratio, pacing and copy norms. Keys
 * are matched loosely so values like "YouTube Shorts" or "yt_shorts" resolve.
 */
export function platformGuidance(platform?: string | null): string {
  const value = (platform ?? "").trim().toLowerCase();

  const shortForm =
    "Vertical 9:16, fast pacing, hook within the first 2 seconds, bold on-screen text, designed for sound-on mobile viewing and a strong loop/CTA at the end.";

  if (/shorts/.test(value))
    return `YouTube Shorts: ${shortForm} Keep total runtime under 60 seconds.`;
  if (/tiktok/.test(value))
    return `TikTok: ${shortForm} Lean into trends, native captions and a punchy spoken hook.`;
  if (/(instagram|reel)/.test(value))
    return `Instagram Reels: ${shortForm} Aesthetic, save-worthy framing; caption optimised for shares.`;
  if (/(youtube|yt)/.test(value))
    return "YouTube (long-form): 16:9, retention-focused structure (hook → value → payoff), clear chapters, a click-worthy SEO title and a keyword-rich description.";
  if (/facebook/.test(value))
    return "Facebook: 1:1 or 9:16, captions baked in for silent autoplay, community-friendly tone, shareable framing.";
  if (/linkedin/.test(value))
    return "LinkedIn: professional, insight-led tone; 1:1 or 16:9; concise on-screen text and a credible, value-first hook.";
  if (/(twitter|^x$|\bx\b)/.test(value))
    return "X / Twitter: short and punchy, 16:9 or 1:1, immediate hook, concise caption with 1–3 sharp hashtags.";

  return "General social video: choose a sensible aspect ratio for the platform, hook early, keep pacing tight and captions readable.";
}

/**
 * Platform-specific runtime caps and scene-count guidance. Uses the brief's
 * duration when provided; otherwise falls back to platform norms.
 */
export function durationGuidance(
  platform?: string | null,
  duration?: string | null,
): string {
  const value = (platform ?? "").trim().toLowerCase();
  const briefDuration = (duration ?? "").trim();
  const briefNote = briefDuration
    ? `Brief target duration: ${briefDuration}. Treat this as the hard total runtime unless the platform cap below is stricter.`
    : "No duration in brief — infer a sensible total runtime from the platform norms below.";

  if (/shorts/.test(value)) {
    return `${briefNote} YouTube Shorts: vertical 9:16, 15–60 seconds total (prefer under 45s).`;
  }
  if (/tiktok/.test(value)) {
    return `${briefNote} TikTok: vertical 9:16, 15–60 seconds total; front-load the hook in the first 3 seconds.`;
  }
  if (/(instagram|reel)/.test(value)) {
    return `${briefNote} Instagram Reels: vertical 9:16, 15–90 seconds total (tighter is better).`;
  }
  if (/(youtube|yt)/.test(value) && !/shorts/.test(value)) {
    return `${briefNote} YouTube long-form: 16:9, typically 3–15 minutes; structure for retention with a strong opening beat.`;
  }
  if (/facebook/.test(value)) {
    return `${briefNote} Facebook: 15–120 seconds for feed video; captions readable for silent autoplay.`;
  }
  if (/linkedin/.test(value)) {
    return `${briefNote} LinkedIn: 30–120 seconds; insight-led pacing, professional tone.`;
  }
  if (/(twitter|^x$|\bx\b)/.test(value)) {
    return `${briefNote} X / Twitter: 15–60 seconds; immediate hook, concise payoff.`;
  }

  return `${briefNote} General social: 15–90 seconds unless the brief states otherwise.`;
}

/**
 * Scene timing rules for the full video plan. Instructs the model how to split
 * runtime across numbered scenes and keep durations additive.
 */
export function sceneTimingRules(
  platform?: string | null,
  duration?: string | null,
): string {
  const value = (platform ?? "").trim().toLowerCase();
  const isShortForm =
    /shorts|tiktok|reel|instagram/.test(value) ||
    (!value && !(duration ?? "").trim());

  if (isShortForm) {
    return [
      "Scene timing rules:",
      "- Plan 4–8 scenes for short-form; each scene 2–8 seconds unless the brief requires fewer.",
      "- Scene 1 must cover 0:00–0:03 and deliver the hook (spoken + visual).",
      "- Use duration strings like 0:00–0:03, 0:03–0:08 — contiguous, non-overlapping, additive to the total runtime.",
      "- script, storyboard, image_prompts, audio_script.voiceover and video_prompt must share the same scene_number set.",
      "- Sum of scene durations must match the target total runtime within ±2 seconds.",
    ].join("\n");
  }

  return [
    "Scene timing rules:",
    "- Plan 6–15 scenes for long-form; vary scene length by narrative beat (shorter for hooks, longer for value).",
    "- Scene 1 must cover 0:00–0:03 and deliver the hook.",
    "- Use duration strings like 0:00–0:03, 0:03–0:15 — contiguous, non-overlapping, additive to the total runtime.",
    "- script, storyboard, image_prompts, audio_script.voiceover and video_prompt must share the same scene_number set.",
    "- Sum of scene durations must match the target total runtime within ±5 seconds.",
  ].join("\n");
}

/** Safety and content-policy block included in every system instruction. */
export const SAFETY_INSTRUCTIONS = [
  "Content safety (mandatory):",
  "- Do not produce content that promotes illegal activity, violence, hate,",
  "  harassment, exploitation, or self-harm.",
  "- Do not request or describe imitation of copyrighted characters, celebrities,",
  "  trademarked logos, or proprietary media franchises. Use original, generic",
  "  descriptions instead (e.g. \"a friendly animated robot\" not a named IP).",
  "- Do not reproduce copyrighted lyrics, script excerpts, or branded slogans.",
  "- If the brief asks for prohibited content, substitute a safe, original alternative",
  "  and note the substitution in a brief production note field when the schema allows.",
].join("\n");

/** Formats the project brief as a bullet list for prompt bodies. */
export function formatBriefSection(input: ProjectInput): string {
  const field = (label: string, value?: string | null) =>
    value && value.trim().length > 0 ? `- ${label}: ${value.trim()}` : null;

  const lines = [
    field("Title", input.title),
    field("Topic / idea", input.topic ?? input.idea),
    field("Video type", input.video_type),
    field("Target platform", input.platform),
    field("Target duration", input.duration),
    field("Preferred language", input.language),
    field("Tone", input.tone),
    field("Target audience", input.audience),
    field("Visual style", input.style),
    field("Special instructions", input.special_instructions),
  ]
    .filter(Boolean)
    .join("\n");

  return lines || "- (no structured brief provided; infer sensible defaults)";
}

/** Core creative context repeated across section prompts. */
export function formatCreativeContext(input: ProjectInput): string {
  const mode = resolveLanguageMode(input.language);

  return [
    "BRIEF",
    formatBriefSection(input),
    "",
    "PLATFORM FORMATTING",
    platformGuidance(input.platform),
    "",
    "LANGUAGE",
    languageDirective(mode),
    "",
    "CREATIVE DIRECTION",
    `- Tone: ${input.tone?.trim() || "match the platform and audience"}`,
    `- Target audience: ${input.audience?.trim() || "infer from topic and platform"}`,
    `- Visual style: ${input.style?.trim() || "cinematic, platform-appropriate"}`,
    `- Target duration: ${input.duration?.trim() || "fit platform norms"}`,
  ].join("\n");
}
