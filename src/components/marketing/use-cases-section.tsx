import {
  Megaphone,
  Building2,
  GraduationCap,
  Video,
} from "lucide-react";

import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const useCases = [
  {
    icon: Video,
    title: "Content creators",
    description:
      "Plan YouTube intros, Shorts, and Reels with scripts and visual direction before you open your editor.",
  },
  {
    icon: Megaphone,
    title: "Marketing teams",
    description:
      "Turn campaign briefs into ad scripts, storyboards, and AI prompts for rapid creative iteration.",
  },
  {
    icon: Building2,
    title: "Agencies & studios",
    description:
      "Standardize client pre-production across projects with reusable briefs and exportable deliverables.",
  },
  {
    icon: GraduationCap,
    title: "Educators & trainers",
    description:
      "Structure lesson videos and course content with clear narration, scenes, and supporting visuals.",
  },
];

export function UseCasesSection() {
  return (
    <section id="use-cases" className="mx-auto w-full max-w-6xl scroll-mt-20 px-6 py-20">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-sm font-semibold uppercase tracking-wider text-primary">
          Use cases
        </p>
        <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
          Built for anyone who ships video content
        </h2>
        <p className="mt-4 text-muted-foreground">
          Whether you are a solo creator or a team producing at scale, VisionScript
          AI adapts to your workflow.
        </p>
      </div>

      <div className="mt-12 grid gap-6 sm:grid-cols-2">
        {useCases.map((useCase) => {
          const Icon = useCase.icon;
          return (
            <Card
              key={useCase.title}
              className="border-border/80 transition-shadow hover:shadow-md"
            >
              <CardHeader>
                <span className="mb-2 flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Icon className="size-5" />
                </span>
                <CardTitle>{useCase.title}</CardTitle>
                <CardDescription>{useCase.description}</CardDescription>
              </CardHeader>
            </Card>
          );
        })}
      </div>
    </section>
  );
}
