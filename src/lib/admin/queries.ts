import "server-only";

import {
  formatPlanLimit,
  getEffectiveGenerationLimit,
} from "@/lib/billing/plans";
import { countMonthlyGenerations } from "@/lib/billing/quota";
import { requireAdmin } from "@/lib/auth/dal";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Plan, Profile, Project, UsageLog } from "@/types/database";

export type AdminStats = {
  userCount: number;
  projectCount: number;
  generationCount: number;
  usageLogCount: number;
};

export type AdminUser = Profile & {
  monthlyGenerations: number;
  effectiveLimit: number;
  limitLabel: string;
};

export type AdminProject = Project & {
  ownerEmail: string | null;
};

export async function getAdminStats(): Promise<AdminStats> {
  await requireAdmin();
  const supabase = createAdminClient();

  const [users, projects, generations, usageLogs] = await Promise.all([
    supabase.from("profiles").select("id", { count: "exact", head: true }),
    supabase.from("projects").select("id", { count: "exact", head: true }),
    supabase
      .from("usage_logs")
      .select("id", { count: "exact", head: true })
      .in("action", ["generation", "regeneration"]),
    supabase.from("usage_logs").select("id", { count: "exact", head: true }),
  ]);

  return {
    userCount: users.count ?? 0,
    projectCount: projects.count ?? 0,
    generationCount: generations.count ?? 0,
    usageLogCount: usageLogs.count ?? 0,
  };
}

export async function listAdminUsers(): Promise<AdminUser[]> {
  await requireAdmin();
  const supabase = createAdminClient();

  const { data: profiles, error } = await supabase
    .from("profiles")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Failed to load users: ${error.message}`);
  }

  const users = await Promise.all(
    (profiles ?? []).map(async (profile) => {
      const monthlyGenerations = await countMonthlyGenerations(
        supabase,
        profile.id,
      );
      const effectiveLimit = getEffectiveGenerationLimit(
        profile.plan as Plan,
        profile.monthly_generation_limit,
      );

      return {
        ...profile,
        monthlyGenerations,
        effectiveLimit,
        limitLabel: formatPlanLimit(effectiveLimit),
      };
    }),
  );

  return users;
}

export async function listAdminProjects(): Promise<AdminProject[]> {
  await requireAdmin();
  const supabase = createAdminClient();

  const { data: projects, error } = await supabase
    .from("projects")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(100);

  if (error) {
    throw new Error(`Failed to load projects: ${error.message}`);
  }

  const userIds = [...new Set((projects ?? []).map((p) => p.user_id))];
  const emailByUserId = new Map<string, string | null>();

  if (userIds.length > 0) {
    const { data: profiles } = await supabase
      .from("profiles")
      .select("id, email")
      .in("id", userIds);

    for (const profile of profiles ?? []) {
      emailByUserId.set(profile.id, profile.email);
    }
  }

  return (projects ?? []).map((project) => ({
    ...project,
    ownerEmail: emailByUserId.get(project.user_id) ?? null,
  }));
}

export async function listAdminUsageLogs(): Promise<UsageLog[]> {
  await requireAdmin();
  const supabase = createAdminClient();

  const { data, error } = await supabase
    .from("usage_logs")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(100);

  if (error) {
    throw new Error(`Failed to load usage logs: ${error.message}`);
  }

  return data ?? [];
}

export async function getUsageEmailMap(
  userIds: string[],
): Promise<Map<string, string | null>> {
  await requireAdmin();
  if (userIds.length === 0) return new Map();

  const supabase = createAdminClient();
  const { data } = await supabase
    .from("profiles")
    .select("id, email")
    .in("id", userIds);

  return new Map((data ?? []).map((p) => [p.id, p.email]));
}
