import { Users, FolderKanban, Sparkles, Activity } from "lucide-react";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { AdminStats } from "@/lib/admin/queries";

interface AdminStatsCardsProps {
  stats: AdminStats;
}

export function AdminStatsCards({ stats }: AdminStatsCardsProps) {
  const items = [
    {
      label: "Users",
      value: stats.userCount,
      hint: "Registered accounts",
      icon: Users,
    },
    {
      label: "Projects",
      value: stats.projectCount,
      hint: "All workspaces",
      icon: FolderKanban,
    },
    {
      label: "Generations",
      value: stats.generationCount,
      hint: "Total AI generations",
      icon: Sparkles,
    },
    {
      label: "Usage logs",
      value: stats.usageLogCount,
      hint: "All logged actions",
      icon: Activity,
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <Card key={item.label}>
            <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {item.label}
              </CardTitle>
              <span className="flex size-8 items-center justify-center rounded-md bg-accent text-accent-foreground">
                <Icon className="size-4" />
              </span>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-semibold tabular-nums">
                {item.value}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">{item.hint}</p>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
