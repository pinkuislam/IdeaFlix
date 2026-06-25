import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { PageHeader } from "@/components/common/page-header";
import { ProjectForm } from "@/components/projects/project-form";
import { getProject } from "@/lib/projects/queries";
import { updateProject } from "@/lib/projects/actions";

export const metadata = {
  title: "Edit project — VisionScript AI",
};

export default async function EditProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const project = await getProject(id);

  if (!project) {
    notFound();
  }

  const updateAction = updateProject.bind(null, project.id);

  return (
    <div className="flex flex-col">
      <Link
        href={`/dashboard/projects/${project.id}`}
        className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> Back to project
      </Link>

      <PageHeader
        title="Edit project"
        description="Update your project's basic information."
      />

      <div className="max-w-3xl">
        <ProjectForm
          action={updateAction}
          mode="edit"
          defaultValues={project}
        />
      </div>
    </div>
  );
}
