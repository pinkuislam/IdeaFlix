import Link from "next/link";
import {
  ArrowRight,
  Clapperboard,
  ImageIcon,
  Mic,
  Sparkles,
  Video,
} from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const outputTypes = [
  { icon: Clapperboard, label: "Scripts" },
  { icon: ImageIcon, label: "Storyboards" },
  { icon: Sparkles, label: "Image prompts" },
  { icon: Mic, label: "Voiceover" },
  { icon: Video, label: "Video prompts" },
];

export function LandingHero() {
  return (
    <section className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-accent/30 to-background" />
        <div className="absolute -top-24 left-1/2 h-[480px] w-[720px] -translate-x-1/2 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute top-32 -right-32 h-64 w-64 rounded-full bg-chart-2/20 blur-3xl" />
      </div>

      <div className="mx-auto grid w-full max-w-6xl gap-12 px-6 py-20 lg:grid-cols-2 lg:items-center lg:py-28">
        <div className="flex flex-col items-start text-left">
          <Badge variant="accent" className="mb-6">
            <Sparkles /> AI video pre-production
          </Badge>

          <h1 className="text-balance text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
            Turn Any Idea Into{" "}
            <span className="bg-gradient-to-r from-primary via-chart-2 to-chart-3 bg-clip-text text-transparent">
              Video-Ready Content
            </span>{" "}
            with AI
          </h1>

          <p className="mt-6 max-w-xl text-pretty text-lg text-muted-foreground">
            Generate scripts, storyboards, image prompts, voiceover scripts, and
            video prompts in minutes.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link href="/signup" className={buttonVariants({ size: "lg" })}>
              Start Creating Free <ArrowRight />
            </Link>
            <Link
              href="/#example"
              className={buttonVariants({ variant: "outline", size: "lg" })}
            >
              See Example Output
            </Link>
          </div>

          <p className="mt-4 text-sm text-muted-foreground">
            No credit card required · Free plan includes 5 generations per month
          </p>
        </div>

        <div className="relative mx-auto w-full max-w-lg lg:max-w-none">
          <div className="rounded-2xl border border-border/80 bg-card/80 p-6 shadow-xl shadow-primary/5 backdrop-blur-sm">
            <div className="mb-4 flex items-center gap-2">
              <span className="size-2.5 rounded-full bg-red-400/80" />
              <span className="size-2.5 rounded-full bg-amber-400/80" />
              <span className="size-2.5 rounded-full bg-emerald-400/80" />
              <span className="ml-2 text-xs text-muted-foreground">
                New project · Product launch teaser
              </span>
            </div>

            <div className="rounded-xl border border-border bg-muted/40 p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Your idea
              </p>
              <p className="mt-2 text-sm leading-relaxed text-foreground">
                A 60-second SaaS product launch for LinkedIn — confident tone,
                modern visuals, clear CTA to start a free trial.
              </p>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {outputTypes.map(({ icon: Icon, label }) => (
                <span
                  key={label}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-foreground"
                >
                  <Icon className="size-3.5 text-primary" />
                  {label}
                </span>
              ))}
            </div>

            <div className="mt-4 flex items-center gap-3 rounded-xl bg-primary/5 px-4 py-3">
              <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Sparkles className="size-4" />
              </span>
              <div>
                <p className="text-sm font-medium">Ready in under 2 minutes</p>
                <p className="text-xs text-muted-foreground">
                  Full video plan with 5 coordinated outputs
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
