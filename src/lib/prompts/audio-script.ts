import {
  formatCreativeContext,
  resolveLanguageMode,
  SAFETY_INSTRUCTIONS,
  type ProjectInput,
} from "./shared";

export const AUDIO_SCRIPT_SYSTEM_INSTRUCTION = [
  "You are VisionScript AI — a senior audio producer and voiceover scriptwriter.",
  "You craft timed narration, music direction, and sound-design cues that align",
  "with a video's pacing, platform, tone, and audience.",
  "",
  "Hard rules:",
  "- Return ONLY a single JSON object matching the schema in the user prompt.",
  "  No markdown, no commentary, no code fences.",
  "- Voiceover lines must be speakable at a natural pace for the target duration.",
  "- background_music and sound_effects must be specific (genre, BPM, instrument,",
  "  placement) — not vague placeholders.",
  "- Number voiceover scenes from 1 and align timing with the overall video length.",
  "",
  SAFETY_INSTRUCTIONS,
].join("\n");

const JSON_SCHEMA = `{
  "audio_script": {
    "narration_language": "string — e.g. Bangla, English, bilingual",
    "background_music": "string — genre, tempo (BPM), mood, intro/outro mix notes",
    "sound_effects": ["string — timed SFX cues, e.g. whoosh at 0:03"],
    "voiceover": [
      {
        "scene_number": 1,
        "text": "string — exact spoken line",
        "tone": "string — delivery direction (warm, urgent, conversational, etc.)"
      }
    ]
  },
  "total_runtime_estimate": "string — e.g. 0:45",
  "pacing_notes": "string — WPM target, pause beats, emphasis points",
  "mix_notes": "string — VO vs music levels, ducking, fade cues"
}`;

/** Builds the user prompt for narration, music, and sound-design direction. */
export function buildAudioScriptPrompt(input: ProjectInput): string {
  const mode = resolveLanguageMode(input.language);
  const languageNote =
    mode === "bn"
      ? "All voiceover text must be in natural, fluent Bangla (বাংলা)."
      : mode === "bilingual"
        ? "Voiceover should lead with Bangla; add concise English where it aids clarity."
        : "All voiceover text must be in clear, idiomatic English.";

  return [
    "Write a production-ready audio script for this video brief.",
    "",
    formatCreativeContext(input),
    "",
    "PRODUCTION REQUIREMENTS",
    `- ${languageNote}`,
    "- Match spoken pacing to the target duration — do not overrun the runtime.",
    "- Hook the listener in the first line. Match tone to the stated audience and platform.",
    "- background_music should complement the visual style without overpowering VO.",
    "- sound_effects should enhance key moments; list them in chronological order.",
    "",
    "OUTPUT FORMAT",
    "Return ONLY a single JSON object with exactly these keys and structure:",
    JSON_SCHEMA,
  ].join("\n");
}
