import * as React from "react";
import { Inbox, type LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: React.ReactNode;
  compact?: boolean;
  className?: string;
}

export function EmptyState({
  icon: Icon = Inbox,
  title,
  description,
  action,
  compact = false,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-2xl border border-dashed border-border/80 bg-muted/20 text-center",
        compact ? "px-5 py-10" : "px-6 py-16",
        className,
      )}
    >
      <div
        className={cn(
          "flex items-center justify-center rounded-2xl bg-gradient-to-br from-primary/10 to-chart-2/15 text-primary",
          compact ? "size-10" : "size-12 rounded-full",
        )}
      >
        <Icon className={compact ? "size-5" : "size-6"} />
      </div>
      <h3
        className={cn(
          "font-semibold tracking-tight",
          compact ? "mt-3 text-sm" : "mt-4 text-base",
        )}
      >
        {title}
      </h3>
      {description ? (
        <p
          className={cn(
            "mt-1 max-w-sm text-muted-foreground",
            compact ? "text-xs leading-relaxed" : "text-sm",
          )}
        >
          {description}
        </p>
      ) : null}
      {action ? (
        <div className={cn(compact ? "mt-4" : "mt-6")}>{action}</div>
      ) : null}
    </div>
  );
}
