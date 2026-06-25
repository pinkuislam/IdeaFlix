import Link from "next/link";
import {
  FileText,
  FolderKanban,
  Settings,
  Sparkles,
  type LucideIcon,
} from "lucide-react";

import { cn } from "@/lib/utils";

interface AiToolsShortcutsProps {
  className?: string;
}

type ToolShortcut = {
  title: string;
  description: string;
  href: string;
  icon: LucideIcon;
};

const tools: ToolShortcut[] = [
  {
    title: "Generate",
    description: "Create a video plan from a brief",
    href: "/dashboard/generate",
    icon: Sparkles,
  },
  {
    title: "Scripts",
    description: "Browse and refine your scripts",
    href: "/dashboard/scripts",
    icon: FileText,
  },
  {
    title: "Projects",
    description: "Manage all video workspaces",
    href: "/dashboard/projects",
    icon: FolderKanban,
  },
  {
    title: "Settings",
    description: "Brand kit, plan, and preferences",
    href: "/dashboard/settings",
    icon: Settings,
  },
];

export function AiToolsShortcuts({ className }: AiToolsShortcutsProps) {
  return (
    <section className={cn("space-y-4", className)}>
      <div className="space-y-1">
        <h2 className="text-lg font-semibold tracking-tight">AI tools</h2>
        <p className="text-sm text-muted-foreground">
          Jump straight into your most-used workflows.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {tools.map((tool) => {
          const Icon = tool.icon;

          return (
            <Link
              key={tool.href}
              href={tool.href}
              className="group flex items-start gap-3 rounded-2xl border border-border/80 bg-card p-4 shadow-sm transition-all hover:border-primary/30 hover:shadow-md"
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted text-muted-foreground transition-colors group-hover:bg-gradient-to-br group-hover:from-primary/10 group-hover:to-chart-2/15 group-hover:text-primary">
                <Icon className="size-4" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold tracking-tight group-hover:text-primary">
                  {tool.title}
                </span>
                <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">
                  {tool.description}
                </span>
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
