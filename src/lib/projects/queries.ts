import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { Project } from "@/types/database";

/**
 * Lists the current user's projects, newest activity first.
 *
 * Ownership is enforced two ways: RLS restricts rows to `auth.uid()`, and we
 * additionally filter by `user_id` for defense-in-depth and a clearer query
 * plan. Returns `[]` if there is no authenticated user.
 */
export async function listProjects(): Promise<Project[]> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .eq("user_id", user.id)
    .order("updated_at", { ascending: false });

  if (error) {
    throw new Error(`Failed to load projects: ${error.message}`);
  }

  return data ?? [];
}

/**
 * Fetches a single project owned by the current user, or `null` when it does
 * not exist / is not theirs. RLS already blocks foreign rows; the explicit
 * `user_id` filter keeps the intent obvious and avoids leaking existence.
 */
export async function getProject(id: string): Promise<Project | null> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to load project: ${error.message}`);
  }

  return data ?? null;
}
