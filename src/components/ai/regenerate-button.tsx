"use client";

import { RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface RegenerateButtonProps {
  /** Section name used for the accessible label / tooltip. */
  section?: string;
  className?: string;
}

/**
 * Placeholder for per-section regeneration. Disabled until section-level
 * regeneration is wired to the generation engine — project-level regeneration
 * already lives in the page header.
 */
export function RegenerateButton({ section, className }: RegenerateButtonProps) {
  const title = section
    ? `Regenerate ${section} — coming soon`
    : "Regenerate — coming soon";

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      disabled
      title={title}
      aria-label={title}
      className={cn("text-muted-foreground", className)}
    >
      <RefreshCw />
      Regenerate
    </Button>
  );
}
