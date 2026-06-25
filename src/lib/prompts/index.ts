/**
 * Prompt template registry.
 *
 * `PROMPT_VERSION` is persisted on each generation (`generations.prompt_version`)
 * so output can be traced back to the exact template that produced it. Bump it
 * whenever a prompt template changes in a way that affects output.
 */

export const PROMPT_VERSION = "prompts@3";

export {
  type ProjectInput,
  type VideoBrief,
  resolveLanguageMode,
  languageDirective,
  platformGuidance,
  durationGuidance,
  sceneTimingRules,
  SAFETY_INSTRUCTIONS,
  formatBriefSection,
  formatCreativeContext,
} from "./shared";

export {
  FULL_VIDEO_PLAN_SYSTEM_INSTRUCTION,
  VIDEO_PLAN_SYSTEM_INSTRUCTION,
  buildFullVideoPlanPrompt,
  buildVideoPlanPrompt,
} from "./full-video-plan";

export {
  IMAGE_PROMPTS_SYSTEM_INSTRUCTION,
  buildImagePromptsPrompt,
} from "./image-prompts";

export {
  AUDIO_SCRIPT_SYSTEM_INSTRUCTION,
  buildAudioScriptPrompt,
} from "./audio-script";

export {
  VIDEO_GENERATION_SYSTEM_INSTRUCTION,
  buildVideoGenerationPrompt,
} from "./video-generation-prompt";

export {
  CAPTION_SEO_SYSTEM_INSTRUCTION,
  buildCaptionSeoPrompt,
} from "./caption-seo";
