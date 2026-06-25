"use server";

import { revalidatePath } from "next/cache";

import { generateProjectPlan, type GenerateOutcome } from "@/lib/ai/generate";
import { generateInputSchema, type GenerateInput } from "@/lib/ai/schema";

/**
 * Server Action wrapper around {@link generateProjectPlan} for use from Server
 * Components, forms, and client components via `startTransition`. Gemini is only
 * ever called on the server through this action — never from the client.
 */
export async function generateVideoPlanAction(
  projectId: string,
  overrides?: GenerateInput,
): Promise<GenerateOutcome> {
  // Defensively re-validate overrides; a client could pass anything.
  const parsed = generateInputSchema.safeParse(overrides ?? {});
  if (!parsed.success) {
    return { ok: false, status: 400, error: "Invalid generation input." };
  }

  const result = await generateProjectPlan(projectId, parsed.data);

  if (result.ok) {
    revalidatePath(`/dashboard/projects/${projectId}`);
    revalidatePath(`/dashboard/projects/${projectId}/edit`);
  }

  return result;
}
