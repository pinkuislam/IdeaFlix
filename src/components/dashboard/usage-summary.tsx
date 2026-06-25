import {
  FileText,
  FolderKanban,
  Sparkles,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import {
  PLAN_DEFINITIONS,
  formatPlanLimit,
} from "@/lib/billing/plans";
import type { UsageSummary } from "@/lib/billing/queries";

interface UsageSummaryProps {
  usage: UsageSummary | null;
  projectCount: number;
  inProgressCount: number;
  completedCount: number;
  className?: string;
}

type StatItem = {
  label: string;
  value: string;
  hint: string;
  icon: LucideIcon;
  accent?: boolean;
};

function StatCard({ stat }: { stat: StatItem }) {
  const Icon = stat.icon;

  return (
    <Card className="rounded-2xl border-border/80 shadow-sm">
      <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {stat.label}
        </CardTitle>
        <span
          className={cn(
            "flex size-9 items-center justify-center rounded-xl",
            stat.accent
              ? "bg-gradient-to-br from-primary to-chart-2 text-primary-foreground shadow-sm"
              : "bg-muted text-muted-foreground",
          )}
        >
          <Icon className="size-4" />
        </span>
      </CardHeader>
      <CardContent>
        <p className="text-3xl font-bold tabular-nums tracking-tight">
          {stat.value}
        </p>
        <p className="mt-1.5 text-xs text-muted-foreground">{stat.hint}</p>
      </CardContent>
    </Card>
  );
}

export function UsageSummarySection({
  usage,
  projectCount,
  inProgressCount,
  completedCount,
  className,
}: UsageSummaryProps) {
  const planLabel = usage
    ? PLAN_DEFINITIONS[usage.plan].label
    : PLAN_DEFINITIONS.free.label;
  const limitLabel = usage
    ? formatPlanLimit(usage.limit)
    : formatPlanLimit(PLAN_DEFINITIONS.free.monthlyLimit);
  const used = usage?.used ?? 0;
  const progress =
    usage && !usage.isUnlimited
      ? Math.min(100, Math.round((usage.used / usage.limit) * 100))
      : 0;

  const stats: StatItem[] = [
    {
      label: "Projects",
      value: String(projectCount),
      icon: FolderKanban,
      hint: projectCount ? "Total workspaces" : "Create your first project",
    },
    {
      label: "In progress",
      value: String(inProgressCount),
      icon: Sparkles,
      hint: "Active briefs",
    },
    {
      label: "Completed",
      value: String(completedCount),
      icon: FileText,
      hint: "Finished scripts",
    },
    {
      label: "AI usage",
      value: usage?.isUnlimited ? `${used}` : `${progress}%`,
      icon: TrendingUp,
      hint: usage?.isUnlimited
        ? `${used} generations this month`
        : `${used} / ${limitLabel} this month`,
      accent: true,
    },
  ];

  return (
    <section className={cn("space-y-4", className)}>
      <div className="space-y-1">
        <h2 className="text-lg font-semibold tracking-tight">Usage summary</h2>
        <p className="text-sm text-muted-foreground">
          Track your workspace activity and monthly AI quota.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <StatCard key={stat.label} stat={stat} />
        ))}
      </div>

      <Card className="overflow-hidden rounded-2xl border-border/80 shadow-sm">
        <div className="bg-gradient-to-r from-primary/10 via-chart-3/10 to-chart-2/10 px-6 py-4">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold">{planLabel} plan</p>
              <p className="text-xs text-muted-foreground">
                {usage?.isUnlimited
                  ? "Unlimited AI generations included"
                  : `${limitLabel} AI generations per month`}
              </p>
            </div>
            {!usage?.isUnlimited ? (
              <p className="text-sm font-medium tabular-nums">
                {used} / {limitLabel} used
              </p>
            ) : (
              <p className="text-sm font-medium tabular-nums">
                {used} generations
              </p>
            )}
          </div>
        </div>
        <CardContent className="p-6 pt-4">
          {!usage?.isUnlimited ? (
            <div
              className="h-2 overflow-hidden rounded-full bg-muted"
              role="progressbar"
              aria-valuenow={used}
              aria-valuemin={0}
              aria-valuemax={usage?.limit ?? PLAN_DEFINITIONS.free.monthlyLimit}
              aria-label="Monthly AI generation usage"
            >
              <div
                className={cn(
                  "h-full rounded-full bg-gradient-to-r from-primary to-chart-2 transition-all",
                  usage?.isAtLimit && "from-destructive to-destructive/80",
                )}
                style={{ width: `${progress}%` }}
              />
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              You&apos;re on an unlimited plan — generate as much as you need.
            </p>
          )}
        </CardContent>
      </Card>
    </section>
  );
}
