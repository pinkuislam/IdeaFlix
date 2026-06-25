import Link from "next/link";
import { FolderKanban, Plus } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { EmptyState } from "@/components/common/empty-state";
import { ProjectCard } from "@/components/projects/project-card";
import { cn } from "@/lib/utils";
import type { Project } from "@/types/database";

interface RecentProjectsSectionProps {
  projects: Project[];
  className?: string;
}

export function RecentProjectsSection({
  projects,
  className,
}: RecentProjectsSectionProps) {
  return (
    <section className={cn("space-y-4", className)}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h2 className="text-lg font-semibold tracking-tight">
            Recent projects
          </h2>
          <p className="text-sm text-muted-foreground">
            Pick up where you left off in your latest workspaces.
          </p>
        </div>
        {projects.length > 0 ? (
          <Link
            href="/dashboard/projects"
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            View all
          </Link>
        ) : null}
      </div>

      {projects.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="No projects yet"
          description="Create your first project to start organizing briefs and generating AI-powered scripts."
          action={
            <Link
              href="/dashboard/projects/new"
              className={buttonVariants({ size: "sm" })}
            >
              <Plus />
              New project
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      )}
    </section>
  );
}
