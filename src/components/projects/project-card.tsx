import Link from "next/link";
import { Clapperboard, Megaphone, Clock } from "lucide-react";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { StatusBadge } from "@/components/projects/status-badge";
import { videoTypeLabel, platformLabel } from "@/lib/projects/schema";
import type { Project } from "@/types/database";

function formatUpdated(iso: string) {
  return new Date(iso).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function ProjectCard({ project }: { project: Project }) {
  return (
    <Link
      href={`/dashboard/projects/${project.id}`}
      className="group block rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      <Card className="h-full rounded-2xl border-border/80 shadow-sm transition-all group-hover:border-primary/30 group-hover:shadow-md">
        <CardHeader className="flex-row items-start justify-between gap-3 space-y-0 pb-3">
          <CardTitle className="line-clamp-2 text-base font-semibold tracking-tight transition-colors group-hover:text-primary">
            {project.title}
          </CardTitle>
          <StatusBadge status={project.status} />
        </CardHeader>
        <CardContent className="flex flex-col gap-4 pt-0">
          <p className="line-clamp-2 min-h-10 text-sm leading-relaxed text-muted-foreground">
            {project.topic?.trim() || "No topic added yet."}
          </p>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border/60 pt-4 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <Clapperboard className="size-3.5" />
              {videoTypeLabel(project.video_type)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Megaphone className="size-3.5" />
              {platformLabel(project.platform)}
            </span>
            <span className="ml-auto inline-flex items-center gap-1.5">
              <Clock className="size-3.5" />
              {formatUpdated(project.updated_at)}
            </span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
