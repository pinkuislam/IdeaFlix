import { z } from "zod";

import { PLAN_OPTIONS } from "@/lib/billing/plans";

export { PLAN_OPTIONS };

export const updatePlanSchema = z.object({
  userId: z.string().uuid(),
  plan: z.enum(["free", "creator", "agency"]),
  monthlyGenerationLimit: z.coerce
    .number()
    .int()
    .min(0, "Limit must be 0 or greater")
    .max(100_000, "Limit is too high"),
});

export type UpdatePlanInput = z.infer<typeof updatePlanSchema>;
