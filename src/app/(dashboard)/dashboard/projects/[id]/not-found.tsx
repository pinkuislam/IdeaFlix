import Link from "next/link";
import { FolderKanban } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { EmptyState } from "@/components/common/empty-state";

export default function ProjectNotFound() {
  return (
    <div className="flex flex-col">
      <EmptyState
        icon={FolderKanban}
        title="Project not found"
        description="This project doesn't exist, or you don't have access to it."
        action={
          <Link
            href="/dashboard/projects"
            className={buttonVariants({ size: "sm" })}
          >
            Back to projects
          </Link>
        }
      />
    </div>
  );
}
