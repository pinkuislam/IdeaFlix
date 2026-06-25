import type { Plan } from "@/types/database";

/** Generations at or above this value are treated as unlimited in the UI. */
export const UNLIMITED_GENERATION_LIMIT = 999_999;

export const PLAN_OPTIONS: Plan[] = ["free", "creator", "agency"];

export type PlanDefinition = {
  label: string;
  monthlyLimit: number;
  description: string;
};

export const PLAN_DEFINITIONS: Record<Plan, PlanDefinition> = {
  free: {
    label: "Free",
    monthlyLimit: 5,
    description: "5 AI generations per month",
  },
  creator: {
    label: "Creator",
    monthlyLimit: 50,
    description: "50 AI generations per month",
  },
  agency: {
    label: "Agency",
    monthlyLimit: UNLIMITED_GENERATION_LIMIT,
    description: "Unlimited AI generations",
  },
};

export const DEFAULT_PLAN_LIMITS: Record<Plan, number> = {
  free: PLAN_DEFINITIONS.free.monthlyLimit,
  creator: PLAN_DEFINITIONS.creator.monthlyLimit,
  agency: PLAN_DEFINITIONS.agency.monthlyLimit,
};

export function monthStartUtcIso(date = new Date()): string {
  return new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1),
  ).toISOString();
}

export function isUnlimitedLimit(limit: number): boolean {
  return limit >= UNLIMITED_GENERATION_LIMIT;
}

export function formatPlanLimit(limit: number): string {
  return isUnlimitedLimit(limit) ? "Unlimited" : String(limit);
}

/**
 * Returns the enforced monthly cap. Admins may override `monthly_generation_limit`
 * per user; otherwise the plan default applies.
 */
export function getEffectiveGenerationLimit(
  plan: Plan,
  monthlyGenerationLimit: number | null | undefined,
): number {
  if (
    monthlyGenerationLimit != null &&
    monthlyGenerationLimit > 0 &&
    !Number.isNaN(monthlyGenerationLimit)
  ) {
    return monthlyGenerationLimit;
  }
  return DEFAULT_PLAN_LIMITS[plan] ?? DEFAULT_PLAN_LIMITS.free;
}

export function getUpgradeSuggestion(
  plan: Plan,
): { nextPlan: Plan; label: string; limitLabel: string } | null {
  if (plan === "free") {
    return {
      nextPlan: "creator",
      label: PLAN_DEFINITIONS.creator.label,
      limitLabel: formatPlanLimit(PLAN_DEFINITIONS.creator.monthlyLimit),
    };
  }
  if (plan === "creator") {
    return {
      nextPlan: "agency",
      label: PLAN_DEFINITIONS.agency.label,
      limitLabel: "unlimited",
    };
  }
  return null;
}

export function formatQuotaExceededMessage(
  plan: Plan,
  limit: number,
  used: number,
): string {
  const planLabel = PLAN_DEFINITIONS[plan].label;
  const limitLabel = formatPlanLimit(limit);
  const upgrade = getUpgradeSuggestion(plan);

  const base = `You've used all ${used} of your ${limitLabel} AI generations this month on the ${planLabel} plan.`;

  if (!upgrade) {
    return `${base} Contact support if you need a higher limit.`;
  }

  return `${base} Upgrade to ${upgrade.label} (${upgrade.limitLabel} generations) — ask an admin or contact support to change your plan.`;
}
