import Link from "next/link";
import { FolderKanban, Plus } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { PageHeader } from "@/components/common/page-header";
import { EmptyState } from "@/components/common/empty-state";
import { ErrorState } from "@/components/common/error-state";
import { ProjectCard } from "@/components/projects/project-card";
import { listProjects } from "@/lib/projects/queries";

export const metadata = {
  title: "Projects — VisionScript AI",
};

export default async function ProjectsPage() {
  let projects;
  try {
    projects = await listProjects();
  } catch {
    return (
      <div className="flex flex-col">
        <PageHeader
          title="Projects"
          description="Organize your video briefs and generated scripts."
        />
        <ErrorState
          title="Couldn't load your projects"
          description="There was a problem reaching the database. Please try again."
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      <PageHeader
        title="Projects"
        description="Organize your video briefs and generated scripts."
        actions={
          <Link
            href="/dashboard/projects/new"
            className={buttonVariants({ size: "sm" })}
          >
            <Plus /> New project
          </Link>
        }
      />

      {projects.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="No projects yet"
          description="Create your first project to capture a video brief and start generating scripts."
          action={
            <Link
              href="/dashboard/projects/new"
              className={buttonVariants({ size: "sm" })}
            >
              <Plus /> New project
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      )}
    </div>
  );
}
