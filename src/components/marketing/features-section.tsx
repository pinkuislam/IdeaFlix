import {
  Clapperboard,
  ImageIcon,
  LayoutGrid,
  Mic,
  Video,
  FileText,
  RefreshCw,
  FolderKanban,
} from "lucide-react";

import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const features = [
  {
    icon: FileText,
    title: "Production scripts",
    description:
      "Scene-by-scene narration, on-screen text, and timing — structured for short-form and long-form video.",
  },
  {
    icon: LayoutGrid,
    title: "Visual storyboards",
    description:
      "Shot descriptions, camera angles, composition notes, and mood for every scene in your plan.",
  },
  {
    icon: ImageIcon,
    title: "Image prompts",
    description:
      "Ready-to-use prompts with aspect ratios and negative prompts for Midjourney, DALL·E, and similar tools.",
  },
  {
    icon: Mic,
    title: "Voiceover scripts",
    description:
      "Natural narration lines tuned to your tone and pacing, ready for AI voice or human recording.",
  },
  {
    icon: Video,
    title: "Video prompts",
    description:
      "Motion and scene prompts formatted for Runway, Pika, and other generative video platforms.",
  },
  {
    icon: Clapperboard,
    title: "Unified video plan",
    description:
      "Every output stays in sync — one brief drives scripts, visuals, and prompts together.",
  },
  {
    icon: RefreshCw,
    title: "Section regeneration",
    description:
      "Not happy with one part? Regenerate individual sections without redoing the entire plan.",
  },
  {
    icon: FolderKanban,
    title: "Project workspaces",
    description:
      "Organize ideas into projects, track status, and revisit plans whenever inspiration strikes.",
  },
];

export function FeaturesSection() {
  return (
    <section id="features" className="mx-auto w-full max-w-6xl scroll-mt-20 px-6 py-20">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-sm font-semibold uppercase tracking-wider text-primary">
          Features
        </p>
        <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
          Everything you need before you hit record
        </h2>
        <p className="mt-4 text-muted-foreground">
          One AI workspace for the full pre-production stack — no juggling
          spreadsheets, docs, and prompt libraries.
        </p>
      </div>

      <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {features.map((feature) => {
          const Icon = feature.icon;
          return (
            <Card
              key={feature.title}
              className="border-border/80 transition-shadow hover:shadow-md"
            >
              <CardHeader>
                <span className="mb-2 flex size-10 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                  <Icon className="size-5" />
                </span>
                <CardTitle className="text-base">{feature.title}</CardTitle>
                <CardDescription>{feature.description}</CardDescription>
              </CardHeader>
            </Card>
          );
        })}
      </div>
    </section>
  );
}
