import { Badge } from "@/components/ui/badge";
import type { AdminProject } from "@/lib/admin/queries";

function formatDate(value: string) {
  return new Date(value).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

const STATUS_VARIANT: Record<
  AdminProject["status"],
  "secondary" | "accent" | "success" | "outline"
> = {
  draft: "outline",
  in_progress: "accent",
  completed: "success",
  archived: "secondary",
};

interface ProjectsTableProps {
  projects: AdminProject[];
}

export function ProjectsTable({ projects }: ProjectsTableProps) {
  if (projects.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-muted-foreground">
        No projects found.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-border">
      <table className="w-full min-w-[48rem] text-left text-sm">
        <thead className="border-b border-border bg-muted/40">
          <tr>
            <th className="px-4 py-3 font-medium">Title</th>
            <th className="px-4 py-3 font-medium">Owner</th>
            <th className="px-4 py-3 font-medium">Status</th>
            <th className="px-4 py-3 font-medium">Created</th>
            <th className="px-4 py-3 font-medium">Updated</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {projects.map((project) => (
            <tr key={project.id}>
              <td className="px-4 py-3">
                <p className="font-medium">{project.title}</p>
                <p className="text-xs text-muted-foreground">
                  {project.id.slice(0, 8)}…
                </p>
              </td>
              <td className="px-4 py-3 text-muted-foreground">
                {project.ownerEmail ?? project.user_id.slice(0, 8)}
              </td>
              <td className="px-4 py-3">
                <Badge variant={STATUS_VARIANT[project.status]}>
                  {project.status.replace("_", " ")}
                </Badge>
              </td>
              <td className="px-4 py-3 text-muted-foreground">
                {formatDate(project.created_at)}
              </td>
              <td className="px-4 py-3 text-muted-foreground">
                {formatDate(project.updated_at)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
