import { FileInput, Sparkles, Download, Layers } from "lucide-react";

const steps = [
  {
    step: "01",
    icon: FileInput,
    title: "Describe your video idea",
    description:
      "Enter your topic, platform, duration, tone, and audience. VisionScript AI understands the brief context for every output.",
  },
  {
    step: "02",
    icon: Sparkles,
    title: "Generate your video plan",
    description:
      "One click produces a coordinated set of scripts, storyboards, image prompts, voiceover lines, and video prompts.",
  },
  {
    step: "03",
    icon: Layers,
    title: "Review and refine",
    description:
      "Browse outputs in organized tabs, copy sections, regenerate individual parts, and edit your storyboard in the workspace.",
  },
  {
    step: "04",
    icon: Download,
    title: "Export and produce",
    description:
      "Take your plan into your favorite editing, image, or video AI tools — or export as PDF or DOCX for your team.",
  },
];

export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="scroll-mt-20 border-y border-border/60 bg-muted/20 py-20"
    >
      <div className="mx-auto w-full max-w-6xl px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-primary">
            How it works
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            From idea to video-ready assets in four steps
          </h2>
          <p className="mt-4 text-muted-foreground">
            VisionScript AI handles the heavy lifting of pre-production so you can
            focus on creating.
          </p>
        </div>

        <ol className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map(({ step, icon: Icon, title, description }) => (
            <li key={step} className="relative flex flex-col">
              <span className="text-xs font-bold tracking-widest text-primary/70">
                {step}
              </span>
              <span className="mt-4 flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Icon className="size-5" />
              </span>
              <h3 className="mt-4 text-lg font-semibold">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {description}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
