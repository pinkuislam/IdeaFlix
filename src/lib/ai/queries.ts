import "server-only";

import { createClient } from "@/lib/supabase/server";
import { videoPlanSchema, type VideoPlan } from "@/lib/ai/schema";

export type LatestVideoPlan = {
  generationId: string;
  version: number;
  model: string | null;
  tokensUsed: number | null;
  createdAt: string;
  plan: VideoPlan;
};

/**
 * Returns the most recent *completed* video plan for a project, or `null` if
 * none exists / the stored output no longer matches the schema. Ownership is
 * enforced by RLS plus an explicit `user_id` filter.
 */
export async function getLatestVideoPlan(
  projectId: string,
): Promise<LatestVideoPlan | null> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data, error } = await supabase
    .from("generations")
    .select("id, version, model, tokens_used, output, created_at")
    .eq("project_id", projectId)
    .eq("user_id", user.id)
    .eq("stage", "video_plan")
    .eq("status", "completed")
    .order("version", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error || !data || !data.output) return null;

  const parsed = videoPlanSchema.safeParse(data.output);
  if (!parsed.success) return null;

  return {
    generationId: data.id,
    version: data.version,
    model: data.model,
    tokensUsed: data.tokens_used,
    createdAt: data.created_at,
    plan: parsed.data,
  };
}
