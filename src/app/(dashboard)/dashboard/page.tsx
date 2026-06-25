import { getProfile, requireUser } from "@/lib/auth/dal";
import { getUserUsageSummary } from "@/lib/billing/queries";
import { listProjects } from "@/lib/projects/queries";
import { createClient } from "@/lib/supabase/server";
import { AiToolsShortcuts } from "@/components/dashboard/ai-tools-shortcuts";
import { BrandKitCard } from "@/components/dashboard/brand-kit-card";
import { QuickCreateCard } from "@/components/dashboard/quick-create-card";
import { RecentProjectsSection } from "@/components/dashboard/recent-projects-section";
import { UsageSummarySection } from "@/components/dashboard/usage-summary";
import { WelcomeCard } from "@/components/dashboard/welcome-card";
import type { BrandKit, Project } from "@/types/database";

export const metadata = {
  title: "Dashboard — VisionScript AI",
};

function getDisplayName(
  fullName: string | null | undefined,
  email: string | null | undefined,
): string {
  if (fullName?.trim()) {
    return fullName.trim().split(/\s+/)[0] ?? "there";
  }
  if (email) {
    return email.split("@")[0] ?? "there";
  }
  return "there";
}

export default async function DashboardPage() {
  const user = await requireUser();
  const profile = await getProfile();
  const usage = await getUserUsageSummary(user.id);

  let projects: Project[] = [];
  try {
    projects = await listProjects();
  } catch {
    projects = [];
  }

  let brandKit: BrandKit | null = null;
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("brand_kits")
      .select("*")
      .order("updated_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    brandKit = data;
  } catch {
    brandKit = null;
  }

  const inProgress = projects.filter((p) => p.status === "in_progress").length;
  const completed = projects.filter((p) => p.status === "completed").length;
  const recent = projects.slice(0, 4);
  const displayName = getDisplayName(profile?.full_name, user.email);

  return (
    <div className="flex flex-col gap-8 pb-2">
      <WelcomeCard
        displayName={displayName}
        projectCount={projects.length}
        inProgressCount={inProgress}
      />

      <div className="grid grid-cols-1 gap-8 xl:grid-cols-3">
        <div className="flex flex-col gap-8 xl:col-span-2">
          <UsageSummarySection
            usage={usage}
            projectCount={projects.length}
            inProgressCount={inProgress}
            completedCount={completed}
          />
          <RecentProjectsSection projects={recent} />
        </div>

        <aside className="flex flex-col gap-8">
          <QuickCreateCard />
          <BrandKitCard brandKit={brandKit} />
          <AiToolsShortcuts />
        </aside>
      </div>
    </div>
  );
}
