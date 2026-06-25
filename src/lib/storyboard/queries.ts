import "server-only";

import { createClient } from "@/lib/supabase/server";
import { getLatestVideoPlan } from "@/lib/ai/queries";
import {
  normalizeScenes,
  scenesFromPlan,
  type StoryboardScene,
} from "@/lib/storyboard/schema";
import type { ArtifactStatus } from "@/types/database";

export type StoryboardData = {
  /** Existing draft storyboard row id, or `null` when nothing is saved yet. */
  storyboardId: string | null;
  title: string | null;
  status: ArtifactStatus | null;
  scenes: StoryboardScene[];
  /**
   * Where `scenes` came from:
   *   - `saved`   — a storyboard row exists and was loaded from the DB
   *   - `derived` — built from the latest generated plan (not yet persisted)
   *   - `empty`   — no storyboard and no plan to derive from
   */
  source: "saved" | "derived" | "empty";
  updatedAt: string | null;
};

/**
 * Loads the current user's editable storyboard for a project.
 *
 * Resolution order:
 *   1. The most recent draft `storyboards` row, if its shots parse as scenes.
 *   2. Otherwise, scenes derived from the latest completed video plan.
 *   3. Otherwise, an empty storyboard.
 *
 * Ownership is enforced by RLS plus an explicit `user_id` filter.
 */
export async function getStoryboardForProject(
  projectId: string,
): Promise<StoryboardData> {
  const empty: StoryboardData = {
    storyboardId: null,
    title: null,
    status: null,
    scenes: [],
    source: "empty",
    updatedAt: null,
  };

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return empty;

  const { data: storyboard } = await supabase
    .from("storyboards")
    .select("id, title, shots, status, updated_at")
    .eq("project_id", projectId)
    .eq("user_id", user.id)
    .eq("status", "draft")
    .order("updated_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (storyboard) {
    const scenes = normalizeScenes(storyboard.shots);
    if (scenes && scenes.length > 0) {
      return {
        storyboardId: storyboard.id,
        title: storyboard.title,
        status: storyboard.status,
        scenes,
        source: "saved",
        updatedAt: storyboard.updated_at,
      };
    }

    // A storyboard row exists but its shots are not in the editable scene shape
    // (e.g. legacy plan shots). Seed the editor from the latest plan, keeping
    // the row id so a save updates it in place.
    const plan = await getLatestVideoPlan(projectId);
    return {
      storyboardId: storyboard.id,
      title: storyboard.title,
      status: storyboard.status,
      scenes: plan ? scenesFromPlan(plan.plan) : [],
      source: plan ? "derived" : "empty",
      updatedAt: storyboard.updated_at,
    };
  }

  const plan = await getLatestVideoPlan(projectId);
  if (plan) {
    return {
      storyboardId: null,
      title: null,
      status: null,
      scenes: scenesFromPlan(plan.plan),
      source: "derived",
      updatedAt: null,
    };
  }

  return empty;
}
