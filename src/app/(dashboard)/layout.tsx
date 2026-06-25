import { DashboardShell } from "@/components/layout/dashboard-shell";
import { ToastProvider } from "@/components/ui/toaster";
import { getUserUsageSummary } from "@/lib/billing/queries";
import { requireUser } from "@/lib/auth/dal";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser();
  const usage = await getUserUsageSummary(user.id);

  return (
    <ToastProvider>
      <DashboardShell userEmail={user.email ?? null} usage={usage}>
        {children}
      </DashboardShell>
    </ToastProvider>
  );
}
