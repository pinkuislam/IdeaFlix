"use server";

import { revalidatePath } from "next/cache";

import { requireUser } from "@/lib/auth/dal";
import { createClient } from "@/lib/supabase/server";
import {
  renumberScenes,
  storyboardScenesSchema,
  type StoryboardScene,
} from "@/lib/storyboard/schema";
import type { Json, TablesInsert } from "@/types/database";

export type SaveStoryboardState =
  | { ok: true; storyboardId: string }
  | { ok: false; error: string };

/**
 * Persists the full set of storyboard scenes for a project under the current
 * user. Upserts a single `draft` storyboard row: it updates the most recent
 * draft if one exists, otherwise inserts a new one. Scenes are renumbered
 * sequentially so `scene_number` always matches order.
 *
 * Ownership is enforced by `requireUser` + the `.eq("user_id")` filter + RLS.
 */
export async function saveStoryboard(
  projectId: string,
  scenes: StoryboardScene[],
): Promise<SaveStoryboardState> {
  const user = await requireUser();

  // Defensively re-validate: a client could send anything.
  const parsed = storyboardScenesSchema.safeParse(scenes);
  if (!parsed.success) {
    return { ok: false, error: "One or more scenes are invalid." };
  }

  const normalized = renumberScenes(parsed.data);
  const supabase = await createClient();

  // Confirm the project belongs to the user before writing artifacts to it.
  const { data: project, error: projectError } = await supabase
    .from("projects")
    .select("id, title")
    .eq("id", projectId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (projectError) {
    return { ok: false, error: `Could not load project: ${projectError.message}` };
  }
  if (!project) {
    return { ok: false, error: "Project not found or you do not have access to it." };
  }

  const shots = normalized as unknown as Json;

  // Find an existing draft to update in place; otherwise insert a fresh one.
  const { data: existing } = await supabase
    .from("storyboards")
    .select("id")
    .eq("project_id", projectId)
    .eq("user_id", user.id)
    .eq("status", "draft")
    .order("updated_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (existing) {
    const { error } = await supabase
      .from("storyboards")
      .update({ shots })
      .eq("id", existing.id)
      .eq("user_id", user.id);

    if (error) {
      return { ok: false, error: `Could not save storyboard: ${error.message}` };
    }
    revalidatePath(`/dashboard/projects/${projectId}`);
    return { ok: true, storyboardId: existing.id };
  }

  const insert: TablesInsert<"storyboards"> = {
    project_id: projectId,
    user_id: user.id,
    title: project.title,
    shots,
    status: "draft",
  };

  const { data: created, error } = await supabase
    .from("storyboards")
    .insert(insert)
    .select("id")
    .single();

  if (error || !created) {
    return {
      ok: false,
      error: `Could not save storyboard: ${error?.message ?? "unknown error"}`,
    };
  }

  revalidatePath(`/dashboard/projects/${projectId}`);
  return { ok: true, storyboardId: created.id };
}
