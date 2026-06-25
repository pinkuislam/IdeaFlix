import { PageHeader } from "@/components/common/page-header";
import { AdminStatsCards } from "@/components/admin/stats-cards";
import { UsersTable } from "@/components/admin/users-table";
import { ProjectsTable } from "@/components/admin/projects-table";
import { UsageTable } from "@/components/admin/usage-table";
import {
  getAdminStats,
  getUsageEmailMap,
  listAdminProjects,
  listAdminUsageLogs,
  listAdminUsers,
} from "@/lib/admin/queries";

export default async function AdminPage() {
  const [stats, users, projects, usageLogs] = await Promise.all([
    getAdminStats(),
    listAdminUsers(),
    listAdminProjects(),
    listAdminUsageLogs(),
  ]);

  const usageUserIds = [...new Set(usageLogs.map((log) => log.user_id))];
  const emailByUserId = await getUsageEmailMap(usageUserIds);

  return (
    <div className="flex flex-col gap-10">
      <PageHeader
        title="Admin dashboard"
        description="Monitor users, projects, and platform usage. Plan limits can be adjusted manually."
      />

      <section>
        <AdminStatsCards stats={stats} />
      </section>

      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold">Users</h2>
          <p className="text-sm text-muted-foreground">
            All registered users and their plan limits.
          </p>
        </div>
        <UsersTable users={users} />
      </section>

      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold">Projects</h2>
          <p className="text-sm text-muted-foreground">
            Recent projects across all users (latest 100).
          </p>
        </div>
        <ProjectsTable projects={projects} />
      </section>

      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold">Usage logs</h2>
          <p className="text-sm text-muted-foreground">
            Recent generation and export activity (latest 100).
          </p>
        </div>
        <UsageTable logs={usageLogs} emailByUserId={emailByUserId} />
      </section>
    </div>
  );
}
