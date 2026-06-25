import { Badge, type BadgeProps } from "@/components/ui/badge";
import type { ProjectStatus } from "@/types/database";

const STATUS_META: Record<
  ProjectStatus,
  { label: string; variant: BadgeProps["variant"] }
> = {
  draft: { label: "Draft", variant: "secondary" },
  in_progress: { label: "In progress", variant: "accent" },
  completed: { label: "Completed", variant: "success" },
  archived: { label: "Archived", variant: "outline" },
};

export function StatusBadge({ status }: { status: ProjectStatus }) {
  const meta = STATUS_META[status] ?? STATUS_META.draft;
  return <Badge variant={meta.variant}>{meta.label}</Badge>;
}
