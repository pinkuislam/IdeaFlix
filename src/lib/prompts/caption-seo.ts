import {
  formatCreativeContext,
  resolveLanguageMode,
  SAFETY_INSTRUCTIONS,
  type ProjectInput,
} from "./shared";

export const CAPTION_SEO_SYSTEM_INSTRUCTION = [
  "You are VisionScript AI — a senior social media strategist and SEO copywriter.",
  "You write platform-native captions, hashtag sets, titles, and descriptions that",
  "maximise discoverability without clickbait or spam.",
  "",
  "Hard rules:",
  "- Return ONLY a single JSON object matching the schema in the user prompt.",
  "  No markdown, no commentary, no code fences.",
  "- captions must include 2–4 distinct variants suited to the target platform.",
  "- hashtags must be relevant, mix broad and niche tags, and avoid banned/spammy",
  "  patterns (no hashtag stuffing).",
  "- seo_title must be click-worthy but honest; description must be keyword-aware",
  "  and include a clear CTA where appropriate.",
  "",
  SAFETY_INSTRUCTIONS,
].join("\n");

const JSON_SCHEMA = `{
  "captions": ["string — 2–4 platform-ready caption variants"],
  "hashtags": ["string — relevant tags without # prefix"],
  "seo_title": "string — click-worthy title (≤ 70 chars when possible)",
  "description": "string — keyword-rich platform description with CTA",
  "keywords": ["string — primary SEO/search keywords"],
  "posting_notes": "string — best time, pinned comment, or link-placement tips"
}`;

/** Builds the user prompt for captions, hashtags, and SEO metadata. */
export function buildCaptionSeoPrompt(input: ProjectInput): string {
  const mode = resolveLanguageMode(input.language);
  const languageNote =
    mode === "bn"
      ? "Captions, title, and description must be in natural Bangla (বাংলা). Hashtags may mix Bangla and English."
      : mode === "bilingual"
        ? "Lead captions and description with Bangla; include English variants or lines where they aid reach."
        : "Captions, title, and description must be in clear English.";

  return [
    "Write platform-ready captions, hashtags, and SEO metadata for this video.",
    "",
    formatCreativeContext(input),
    "",
    "PRODUCTION REQUIREMENTS",
    `- ${languageNote}`,
    "- Match caption length and tone to the target platform (Shorts vs long-form YouTube).",
    "- Front-load the hook in the first line of each caption variant.",
    "- Hashtags: 5–15 tags, platform-appropriate; include Bangla tags when language is Bangla or bilingual.",
    "- seo_title and description should reflect the topic, audience, and search intent.",
    "- Avoid misleading claims, trademarked slogans, and copyrighted tag lines.",
    "",
    "OUTPUT FORMAT",
    "Return ONLY a single JSON object with exactly these keys and structure:",
    JSON_SCHEMA,
  ].join("\n");
}
