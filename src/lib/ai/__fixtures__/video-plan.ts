import type { VideoPlan } from "@/lib/ai/schema";

/** Minimal valid video plan for tests. */
export function makeVideoPlan(overrides: Partial<VideoPlan> = {}): VideoPlan {
  return {
    concept: "A short video about staying focused at work.",
    target_audience: "Busy professionals juggling too many apps",
    audience_pain_point: "Context switching kills productivity",
    hook: "Still jumping between five tabs?",
    script: [
      {
        scene_number: 1,
        duration: "0:00–0:03",
        narration: "Still jumping between five tabs?",
        on_screen_text: "One focus block",
      },
    ],
    storyboard: [
      {
        scene_number: 1,
        shot_description: "Cluttered desktop with many browser tabs",
        camera: "Medium close-up, static",
        composition: "Subject centered, shallow depth of field",
        mood: "Overwhelmed, cool office lighting",
      },
    ],
    image_prompts: [
      {
        scene_number: 1,
        prompt: "Overwhelmed professional at a desk with many browser tabs, cinematic",
        negative_prompt: "blur, watermark, text artifacts",
        aspect_ratio: "9:16",
      },
    ],
    audio_script: {
      narration_language: "English",
      background_music: "Minimal lo-fi, 85 BPM, subtle under VO",
      sound_effects: ["soft notification ping at 0:02"],
      voiceover: [
        {
          scene_number: 1,
          text: "Still jumping between five tabs?",
          tone: "conversational, slightly urgent",
        },
      ],
    },
    video_prompt: [
      {
        scene_number: 1,
        prompt: "Professional at desk overwhelmed by browser tabs",
        motion: "Slow push-in on the monitor",
        duration: "3s",
      },
    ],
    captions: ["One block. One focus. Try it today."],
    hashtags: ["productivity", "focus"],
    seo_title: "Stop tab overload in 30 seconds",
    description: "Learn a simple focus ritual for busy workdays.",
    call_to_action: "Start your free focus block today",
    ...overrides,
  };
}
