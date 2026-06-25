import { Sparkles } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface WelcomeCardProps {
  displayName: string;
  projectCount: number;
  inProgressCount: number;
  className?: string;
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export function WelcomeCard({
  displayName,
  projectCount,
  inProgressCount,
  className,
}: WelcomeCardProps) {
  const greeting = getGreeting();

  return (
    <section
      className={cn(
        "relative overflow-hidden rounded-2xl border border-border bg-card shadow-sm",
        className,
      )}
    >
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-primary/[0.07] via-transparent to-chart-2/[0.08]"
        aria-hidden
      />
      <div className="pointer-events-none absolute -right-8 -top-8 size-40 rounded-full bg-gradient-to-br from-primary/10 to-chart-2/10 blur-2xl" />

      <div className="relative flex flex-col gap-6 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div className="max-w-xl space-y-3">
          <Badge variant="accent" className="w-fit">
            <Sparkles />
            VisionScript AI
          </Badge>
          <div className="space-y-2">
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {greeting}, {displayName}
            </h1>
            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
              Your creative workspace for video scripts, storyboards, and
              production-ready AI output — all in one place.
            </p>
          </div>
        </div>

        <dl className="grid shrink-0 grid-cols-2 gap-3 sm:gap-4">
          <div className="rounded-xl border border-border/80 bg-background/80 px-4 py-3 backdrop-blur-sm">
            <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Projects
            </dt>
            <dd className="mt-1 text-2xl font-bold tabular-nums tracking-tight">
              {projectCount}
            </dd>
          </div>
          <div className="rounded-xl border border-border/80 bg-background/80 px-4 py-3 backdrop-blur-sm">
            <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              In progress
            </dt>
            <dd className="mt-1 text-2xl font-bold tabular-nums tracking-tight">
              {inProgressCount}
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
