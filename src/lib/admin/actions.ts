"use server";

import { revalidatePath } from "next/cache";

import { requireAdmin } from "@/lib/auth/dal";
import { updatePlanSchema } from "@/lib/admin/schema";
import { createAdminClient } from "@/lib/supabase/admin";

export type UpdatePlanState =
  | { ok: true }
  | { ok: false; error: string }
  | undefined;

export async function updateUserPlan(
  _prevState: UpdatePlanState,
  formData: FormData,
): Promise<UpdatePlanState> {
  await requireAdmin();

  const parsed = updatePlanSchema.safeParse({
    userId: formData.get("userId"),
    plan: formData.get("plan"),
    monthlyGenerationLimit: formData.get("monthlyGenerationLimit"),
  });

  if (!parsed.success) {
    const message =
      parsed.error.issues[0]?.message ?? "Invalid plan update request.";
    return { ok: false, error: message };
  }

  const { userId, plan, monthlyGenerationLimit } = parsed.data;
  const supabase = createAdminClient();

  const { error } = await supabase
    .from("profiles")
    .update({
      plan,
      monthly_generation_limit: monthlyGenerationLimit,
    })
    .eq("id", userId);

  if (error) {
    return { ok: false, error: `Could not update plan: ${error.message}` };
  }

  revalidatePath("/admin");
  return { ok: true };
}
