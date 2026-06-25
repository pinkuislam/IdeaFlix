import "server-only";

import {
  formatQuotaExceededMessage,
  getEffectiveGenerationLimit,
  isUnlimitedLimit,
  monthStartUtcIso,
} from "@/lib/billing/plans";
import { createClient } from "@/lib/supabase/server";
import type { Plan } from "@/types/database";

export type UsageSummary = {
  plan: Plan;
  used: number;
  limit: number;
  remaining: number | null;
  isUnlimited: boolean;
  isAtLimit: boolean;
};

type SupabaseServerClient = Awaited<ReturnType<typeof createClient>>;

const GENERATION_ACTIONS = ["generation", "regeneration"] as const;

export async function countMonthlyGenerations(
  supabase: SupabaseServerClient,
  userId: string,
): Promise<number> {
  const { count, error } = await supabase
    .from("usage_logs")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .in("action", [...GENERATION_ACTIONS])
    .gte("created_at", monthStartUtcIso());

  if (error) return 0;
  return count ?? 0;
}

export async function getUsageSummaryForUser(
  supabase: SupabaseServerClient,
  userId: string,
): Promise<UsageSummary | null> {
  const { data: profile, error } = await supabase
    .from("profiles")
    .select("plan, monthly_generation_limit")
    .eq("id", userId)
    .maybeSingle();

  if (error || !profile) return null;

  const plan = profile.plan as Plan;
  const limit = getEffectiveGenerationLimit(
    plan,
    profile.monthly_generation_limit,
  );
  const used = await countMonthlyGenerations(supabase, userId);
  const unlimited = isUnlimitedLimit(limit);

  return {
    plan,
    used,
    limit,
    remaining: unlimited ? null : Math.max(0, limit - used),
    isUnlimited: unlimited,
    isAtLimit: !unlimited && used >= limit,
  };
}

export type QuotaCheckResult =
  | { ok: true; usage: UsageSummary }
  | { ok: false; error: string; usage: UsageSummary };

/**
 * Enforces the monthly generation quota before expensive AI work.
 * Fails open on transient read errors so a DB hiccup never blocks the user.
 */
export async function checkMonthlyQuota(
  supabase: SupabaseServerClient,
  userId: string,
): Promise<QuotaCheckResult | { ok: true; usage: null }> {
  const usage = await getUsageSummaryForUser(supabase, userId);
  if (!usage) return { ok: true, usage: null };

  if (usage.isUnlimited || !usage.isAtLimit) {
    return { ok: true, usage };
  }

  return {
    ok: false,
    usage,
    error: formatQuotaExceededMessage(usage.plan, usage.limit, usage.used),
  };
}
