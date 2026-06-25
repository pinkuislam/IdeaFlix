import { z } from "zod";

import type { VideoPlan } from "@/lib/ai/schema";
import type { Json } from "@/types/database";

/**
 * The editable storyboard scene shape.
 *
 * This is a richer, creator-facing view than the raw `videoPlanSchema.storyboard`
 * shots: it merges the fields a user actually reviews on a storyboard — pacing
 * (duration), narration (voiceover), the shot (visual), burned-in copy
 * (on-screen text), framing (camera), and the image-generation prompt.
 *
 * Persisted in `storyboards.shots` (jsonb). Validated on save so a malformed
 * client payload fails fast.
 */
export const storyboardSceneSchema = z.object({
  scene_number: z.number().int().min(1),
  duration: z.string().trim().max(60),
  voiceover: z.string().trim().max(4000),
  visual: z.string().trim().max(4000),
  on_screen_text: z.string().trim().max(2000),
  camera: z.string().trim().max(400),
  image_prompt: z.string().trim().max(4000),
});

export type StoryboardScene = z.infer<typeof storyboardSceneSchema>;

export const storyboardScenesSchema = z.array(storyboardSceneSchema).max(100);

/** An empty scene with the supplied 1-based number — used by "Add scene". */
export function emptyScene(sceneNumber: number): StoryboardScene {
  return {
    scene_number: sceneNumber,
    duration: "",
    voiceover: "",
    visual: "",
    on_screen_text: "",
    camera: "",
    image_prompt: "",
  };
}

/**
 * Renumbers scenes sequentially from 1 in array order. Called on the client
 * after reorder/add/delete and again on the server so `scene_number` always
 * reflects position.
 */
export function renumberScenes(scenes: StoryboardScene[]): StoryboardScene[] {
  return scenes.map((scene, index) => ({ ...scene, scene_number: index + 1 }));
}

function asString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

/**
 * Tolerantly reads an arbitrary jsonb value (e.g. previously-saved scenes, or
 * legacy `plan.storyboard` shots) into editable scenes. Returns `null` when the
 * value is not an array of objects, so callers can fall back to deriving scenes
 * from the latest plan. Unknown/missing fields become empty strings rather than
 * throwing, keeping old artifacts openable.
 */
export function normalizeScenes(value: Json | null | undefined): StoryboardScene[] | null {
  if (!Array.isArray(value)) return null;

  const scenes: StoryboardScene[] = [];
  for (const [index, raw] of value.entries()) {
    if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
      return null;
    }
    const row = raw as Record<string, unknown>;
    const rawNumber = row.scene_number;
    const sceneNumber =
      typeof rawNumber === "number" && Number.isFinite(rawNumber)
        ? Math.trunc(rawNumber)
        : index + 1;

    scenes.push({
      scene_number: sceneNumber > 0 ? sceneNumber : index + 1,
      duration: asString(row.duration),
      // Legacy shots used `shot_description`; new scenes use `visual`.
      visual: asString(row.visual) || asString(row.shot_description),
      voiceover: asString(row.voiceover) || asString(row.narration),
      on_screen_text: asString(row.on_screen_text),
      camera: asString(row.camera),
      image_prompt: asString(row.image_prompt) || asString(row.prompt),
    });
  }

  return scenes;
}

/**
 * Builds an initial, editable storyboard from a generated video plan by merging
 * the per-scene data scattered across the plan's sections (script, storyboard,
 * audio voiceover, image prompts) keyed by `scene_number`. Used the first time a
 * user opens the storyboard for a project, before anything is saved.
 */
export function scenesFromPlan(plan: VideoPlan): StoryboardScene[] {
  const merged = new Map<number, StoryboardScene>();

  const get = (sceneNumber: number): StoryboardScene => {
    let scene = merged.get(sceneNumber);
    if (!scene) {
      scene = emptyScene(sceneNumber);
      merged.set(sceneNumber, scene);
    }
    return scene;
  };

  for (const item of plan.script) {
    const scene = get(item.scene_number);
    scene.duration = item.duration;
    scene.voiceover = item.narration;
    scene.on_screen_text = item.on_screen_text;
  }

  for (const shot of plan.storyboard) {
    const scene = get(shot.scene_number);
    scene.visual = shot.shot_description;
    scene.camera = shot.camera;
  }

  // Prefer dedicated voiceover lines over raw script narration when present.
  for (const line of plan.audio_script.voiceover) {
    if (line.text) get(line.scene_number).voiceover = line.text;
  }

  for (const item of plan.image_prompts) {
    get(item.scene_number).image_prompt = item.prompt;
  }

  const scenes = [...merged.values()].sort(
    (a, b) => a.scene_number - b.scene_number,
  );
  return renumberScenes(scenes);
}
