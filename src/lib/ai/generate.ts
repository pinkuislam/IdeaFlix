import "server-only";

import { checkMonthlyQuota } from "@/lib/billing/quota";
import { getUser } from "@/lib/auth/dal";
import { createClient } from "@/lib/supabase/server";
import { generateVideoPlanWithGemini, type GeminiErrorCode } from "@/lib/ai/gemini";
import type { GenerateInput, VideoPlan } from "@/lib/ai/schema";
import {
  PROMPT_VERSION,
  VIDEO_PLAN_SYSTEM_INSTRUCTION,
  buildVideoPlanPrompt,
  type VideoBrief,
} from "@/lib/prompts";
import type { Json, TablesInsert } from "@/types/database";

/**
 * Orchestrates one video-plan generation run end-to-end:
 *
 *   auth → load+own project → build brief → reserve a `generations` row
 *   → call Gemini → validate → persist output (completed) or error (failed)
 *   → log usage.
 *
 * Returns a discriminated union carrying an HTTP `status` so both the route
 * handler and the server action can surface failures consistently. It never
 * throws for expected failure modes.
 */

const STAGE = "video_plan" as const;

export type GenerateOutcome =
  | { ok: true; generationId: string; version: number; output: VideoPlan }
  | {
      ok: false;
      status: number;
      error: string;
      quotaExceeded?: boolean;
    };

export async function generateProjectPlan(
  projectId: string,
  overrides: GenerateInput = {},
): Promise<GenerateOutcome> {
  const user = await getUser();
  if (!user) {
    return { ok: false, status: 401, error: "You must be signed in." };
  }

  const supabase = await createClient();

  // Load the project, scoped to the owner (RLS + explicit filter).
  const { data: project, error: projectError } = await supabase
    .from("projects")
    .select("*")
    .eq("id", projectId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (projectError) {
    return {
      ok: false,
      status: 500,
      error: `Could not load project: ${projectError.message}`,
    };
  }
  if (!project) {
    return {
      ok: false,
      status: 404,
      error: "Project not found or you do not have access to it.",
    };
  }

  // Enforce the monthly generation quota before doing any expensive work.
  const quota = await checkMonthlyQuota(supabase, user.id);
  if (!quota.ok) {
    return {
      ok: false,
      status: 429,
      error: quota.error,
      quotaExceeded: true,
    };
  }

  // Merge the stored brief with any request-time overrides.
  const brief: VideoBrief = {
    title: overrides.title ?? project.title,
    topic: overrides.topic ?? project.topic,
    idea: project.idea,
    video_type: overrides.video_type ?? project.video_type,
    platform: overrides.platform ?? project.platform,
    duration: overrides.duration ?? project.duration,
    language: overrides.language ?? project.language,
    tone: overrides.tone ?? project.tone,
    audience: overrides.audience ?? project.audience,
    style: overrides.style ?? project.style,
    special_instructions:
      overrides.special_instructions ?? project.special_instructions,
  };

  if (!brief.topic && !brief.idea) {
    return {
      ok: false,
      status: 400,
      error: "Add a topic or idea to the project before generating a plan.",
    };
  }

  // Reserve the next version up-front so the row records provenance even if the
  // model call fails. `(project_id, stage, version)` is unique.
  const { data: latest, error: latestError } = await supabase
    .from("generations")
    .select("version")
    .eq("project_id", projectId)
    .eq("stage", STAGE)
    .order("version", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (latestError) {
    return {
      ok: false,
      status: 500,
      error: `Could not read generation history: ${latestError.message}`,
    };
  }

  const version = (latest?.version ?? 0) + 1;

  const reservation: TablesInsert<"generations"> = {
    project_id: projectId,
    user_id: user.id,
    stage: STAGE,
    version,
    status: "generating",
    prompt_version: PROMPT_VERSION,
    input: brief as unknown as Json,
  };

  const { data: generation, error: insertError } = await supabase
    .from("generations")
    .insert(reservation)
    .select("id")
    .single();

  if (insertError || !generation) {
    return {
      ok: false,
      status: 500,
      error: `Could not start generation: ${insertError?.message ?? "unknown error"}`,
    };
  }

  // Call the model.
  const result = await generateVideoPlanWithGemini({
    systemInstruction: VIDEO_PLAN_SYSTEM_INSTRUCTION,
    userPrompt: buildVideoPlanPrompt(brief),
  });

  if (!result.ok) {
    await supabase
      .from("generations")
      .update({ status: "failed", error: result.error })
      .eq("id", generation.id);

    const status = result.code === "config" ? 500 : 502;
    return {
      ok: false,
      status,
      error: userFacingGenerationError(result.code, result.error),
    };
  }

  // Persist the validated plan.
  const { error: updateError } = await supabase
    .from("generations")
    .update({
      status: "completed",
      output: result.data as unknown as Json,
      model: result.model,
      tokens_used: result.tokensUsed,
      error: null,
    })
    .eq("id", generation.id);

  if (updateError) {
    return {
      ok: false,
      status: 500,
      error: `Generation succeeded but could not be saved: ${updateError.message}`,
    };
  }

  // Fan the structured plan out into the per-stage artifact tables so each
  // section becomes individually viewable/approvable. Best-effort: the
  // canonical output already lives on the generation row.
  await persistArtifacts(supabase, {
    projectId,
    userId: user.id,
    generationId: generation.id,
    plan: result.data,
  });

  // Best-effort metering; never fail the request because logging failed.
  await supabase.from("usage_logs").insert({
    user_id: user.id,
    project_id: projectId,
    generation_id: generation.id,
    action: version > 1 ? "regeneration" : "generation",
    stage: STAGE,
    model: result.model,
    tokens_used: result.tokensUsed ?? 0,
  });

  return {
    ok: true,
    generationId: generation.id,
    version,
    output: result.data,
  };
}

function userFacingGenerationError(
  code: GeminiErrorCode,
  internalError: string,
): string {
  switch (code) {
    case "config":
      return "Video plan generation is temporarily unavailable. Please try again later.";
    case "parse":
    case "validation":
      return "The AI response could not be processed. Please try generating again.";
    case "empty":
      return "The AI returned no content. Please try again with a shorter brief or different topic.";
    case "request":
      return "Could not reach the AI service. Please check your connection and try again.";
    default:
      return internalError;
  }
}

type SupabaseServerClient = Awaited<ReturnType<typeof createClient>>;

/**
 * Writes the validated plan into the per-stage artifact tables. Replaces any
 * existing *draft* artifacts for the project (approved ones are preserved), then
 * inserts a fresh storyboard plus per-scene image/video prompts and an audio
 * script. All failures are swallowed — the generation row remains the source of
 * truth.
 */
async function persistArtifacts(
  supabase: SupabaseServerClient,
  args: {
    projectId: string;
    userId: string;
    generationId: string;
    plan: VideoPlan;
  },
): Promise<void> {
  const { projectId, userId, generationId, plan } = args;

  try {
    // Clear previous drafts so the latest plan is the visible one.
    await Promise.all([
      supabase
        .from("image_prompts")
        .delete()
        .eq("project_id", projectId)
        .eq("status", "draft"),
      supabase
        .from("video_prompts")
        .delete()
        .eq("project_id", projectId)
        .eq("status", "draft"),
      supabase
        .from("audio_scripts")
        .delete()
        .eq("project_id", projectId)
        .eq("status", "draft"),
      supabase
        .from("storyboards")
        .delete()
        .eq("project_id", projectId)
        .eq("status", "draft"),
    ]);

    const { data: storyboard } = await supabase
      .from("storyboards")
      .insert({
        project_id: projectId,
        user_id: userId,
        generation_id: generationId,
        title: plan.concept.slice(0, 200),
        shots: plan.storyboard as unknown as Json,
        status: "draft",
      })
      .select("id")
      .single();

    const storyboardId = storyboard?.id ?? null;

    const imageRows: TablesInsert<"image_prompts">[] = plan.image_prompts.map(
      (item) => ({
        project_id: projectId,
        user_id: userId,
        generation_id: generationId,
        storyboard_id: storyboardId,
        shot_index: item.scene_number,
        prompt: item.prompt,
        negative_prompt: item.negative_prompt,
        parameters: { aspect_ratio: item.aspect_ratio } as unknown as Json,
        status: "draft",
      }),
    );

    const videoRows: TablesInsert<"video_prompts">[] = plan.video_prompt.map(
      (item) => ({
        project_id: projectId,
        user_id: userId,
        generation_id: generationId,
        storyboard_id: storyboardId,
        shot_index: item.scene_number,
        prompt: item.prompt,
        parameters: {
          motion: item.motion,
          duration: item.duration,
        } as unknown as Json,
        status: "draft",
      }),
    );

    await Promise.all([
      imageRows.length
        ? supabase.from("image_prompts").insert(imageRows)
        : Promise.resolve(),
      videoRows.length
        ? supabase.from("video_prompts").insert(videoRows)
        : Promise.resolve(),
      supabase.from("audio_scripts").insert({
        project_id: projectId,
        user_id: userId,
        generation_id: generationId,
        title: plan.concept.slice(0, 200),
        content: plan.audio_script as unknown as Json,
        status: "draft",
      }),
    ]);
  } catch {
    // Best-effort: the canonical plan is already saved on the generation row.
  }
}
