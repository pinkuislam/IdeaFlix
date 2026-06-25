import Link from "next/link";
import { ArrowRight, Plus, Sparkles } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface QuickCreateCardProps {
  className?: string;
}

export function QuickCreateCard({ className }: QuickCreateCardProps) {
  return (
    <section
      className={cn(
        "relative overflow-hidden rounded-2xl border border-border bg-card shadow-sm",
        className,
      )}
    >
      <div
        className="absolute inset-0 bg-gradient-to-br from-primary via-primary/90 to-chart-2"
        aria-hidden
      />
      <div className="pointer-events-none absolute -bottom-6 -right-6 size-32 rounded-full bg-white/10 blur-2xl" />

      <div className="relative flex flex-col gap-5 p-6 text-primary-foreground">
        <div className="flex size-11 items-center justify-center rounded-xl bg-white/15 backdrop-blur-sm">
          <Sparkles className="size-5" />
        </div>

        <div className="space-y-2">
          <h2 className="text-lg font-semibold tracking-tight">
            Start a new project
          </h2>
          <p className="text-sm leading-relaxed text-primary-foreground/85">
            Capture your video brief and let VisionScript AI build a
            production-ready plan in minutes.
          </p>
        </div>

        <Link
          href="/dashboard/projects/new"
          className={buttonVariants({
            size: "sm",
            className:
              "w-full bg-white text-primary shadow-sm hover:bg-white/90 sm:w-auto",
          })}
        >
          <Plus />
          Create project
          <ArrowRight />
        </Link>
      </div>
    </section>
  );
}
