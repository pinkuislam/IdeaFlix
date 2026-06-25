"use server";

import { revalidatePath } from "next/cache";

import { requireUser } from "@/lib/auth/dal";
import { createClient } from "@/lib/supabase/server";
import {
  parseProjectForm,
  type ProjectFieldErrors,
} from "@/lib/projects/schema";
import type { TablesInsert, TablesUpdate } from "@/types/database";

export type ProjectFormState =
  | {
      ok?: boolean;
      error?: string;
      fieldErrors?: ProjectFieldErrors;
      projectId?: string;
    }
  | undefined;

export type DeleteProjectState =
  | { ok?: boolean; error?: string }
  | undefined;

/**
 * Creates a project owned by the authenticated user. Returns validation errors
 * (for `useActionState`) or `{ ok, projectId }` so the client can toast and
 * navigate. Does not redirect itself, keeping the success UX on the client.
 */
export async function createProject(
  _prevState: ProjectFormState,
  formData: FormData,
): Promise<ProjectFormState> {
  const user = await requireUser();

  const parsed = parseProjectForm(formData);
  if (!parsed.success) {
    return { fieldErrors: parsed.fieldErrors };
  }

  const supabase = await createClient();
  const payload: TablesInsert<"projects"> = {
    user_id: user.id,
    ...parsed.data,
  };

  const { data, error } = await supabase
    .from("projects")
    .insert(payload)
    .select("id")
    .single();

  if (error) {
    return { error: `Could not create project: ${error.message}` };
  }

  revalidatePath("/dashboard/projects");
  revalidatePath("/dashboard");

  return { ok: true, projectId: data.id };
}

/**
 * Updates an existing project. The `.eq("user_id")` filter plus RLS guarantee a
 * user can only mutate their own rows; a missing match yields a clear error.
 */
export async function updateProject(
  projectId: string,
  _prevState: ProjectFormState,
  formData: FormData,
): Promise<ProjectFormState> {
  const user = await requireUser();

  const parsed = parseProjectForm(formData);
  if (!parsed.success) {
    return { fieldErrors: parsed.fieldErrors };
  }

  const supabase = await createClient();
  const payload: TablesUpdate<"projects"> = { ...parsed.data };

  const { data, error } = await supabase
    .from("projects")
    .update(payload)
    .eq("id", projectId)
    .eq("user_id", user.id)
    .select("id")
    .maybeSingle();

  if (error) {
    return { error: `Could not update project: ${error.message}` };
  }
  if (!data) {
    return { error: "Project not found or you do not have access to it." };
  }

  revalidatePath("/dashboard/projects");
  revalidatePath(`/dashboard/projects/${projectId}`);
  revalidatePath(`/dashboard/projects/${projectId}/edit`);
  revalidatePath("/dashboard");

  return { ok: true, projectId };
}

/**
 * Deletes a project owned by the current user. Returns `{ ok }` so the caller
 * can toast and navigate; revalidates the list and overview.
 */
export async function deleteProject(
  projectId: string,
): Promise<DeleteProjectState> {
  const user = await requireUser();

  const supabase = await createClient();
  const { error } = await supabase
    .from("projects")
    .delete()
    .eq("id", projectId)
    .eq("user_id", user.id);

  if (error) {
    return { error: `Could not delete project: ${error.message}` };
  }

  revalidatePath("/dashboard/projects");
  revalidatePath("/dashboard");

  return { ok: true };
}
