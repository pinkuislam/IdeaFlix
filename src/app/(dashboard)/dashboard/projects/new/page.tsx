import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { PageHeader } from "@/components/common/page-header";
import { ProjectForm } from "@/components/projects/project-form";
import { createProject } from "@/lib/projects/actions";
import { requireUser } from "@/lib/auth/dal";

export const metadata = {
  title: "New project — VisionScript AI",
};

export default async function NewProjectPage() {
  await requireUser();

  return (
    <div className="flex flex-col">
      <Link
        href="/dashboard/projects"
        className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> Back to projects
      </Link>

      <PageHeader
        title="New project"
        description="Describe your video brief. You can refine everything later."
      />

      <div className="max-w-3xl">
        <ProjectForm action={createProject} mode="create" />
      </div>
    </div>
  );
}
