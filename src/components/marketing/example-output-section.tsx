import {
  AlignLeft,
  Clapperboard,
  ImageIcon,
  LayoutGrid,
  Mic,
  Video,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const tabs = [
  { id: "script", label: "Script", icon: AlignLeft, active: true },
  { id: "storyboard", label: "Storyboard", icon: LayoutGrid, active: false },
  { id: "images", label: "Images", icon: ImageIcon, active: false },
  { id: "voiceover", label: "Voiceover", icon: Mic, active: false },
  { id: "video", label: "Video", icon: Video, active: false },
];

const scriptScenes = [
  {
    scene: 1,
    duration: "0:00–0:12",
    narration:
      "Every great product starts with a problem. Teams waste hours turning ideas into video — until now.",
    onScreen: "VisionScript AI",
  },
  {
    scene: 2,
    duration: "0:12–0:28",
    narration:
      "Describe your concept once. Get scripts, storyboards, and AI prompts — all aligned, all ready.",
    onScreen: "Idea → Video plan in minutes",
  },
  {
    scene: 3,
    duration: "0:28–0:45",
    narration:
      "Export to your editor, image tool, or video AI. Ship faster without sacrificing quality.",
    onScreen: "Start your free trial →",
  },
];

export function ExampleOutputSection() {
  return (
    <section
      id="example"
      className="scroll-mt-20 border-y border-border/60 bg-muted/20 py-20"
    >
      <div className="mx-auto w-full max-w-6xl px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-primary">
            Example output
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            See what a generated plan looks like
          </h2>
          <p className="mt-4 text-muted-foreground">
            A sample 45-second SaaS launch script — one of five coordinated outputs
            from a single brief.
          </p>
        </div>

        <div className="mx-auto mt-12 max-w-4xl overflow-hidden rounded-2xl border border-border bg-card shadow-lg">
          <div className="flex items-center justify-between border-b border-border bg-muted/30 px-4 py-3">
            <div className="flex items-center gap-2">
              <Clapperboard className="size-4 text-primary" />
              <span className="text-sm font-medium">Product launch teaser</span>
              <Badge variant="secondary" className="hidden sm:inline-flex">
                45s · LinkedIn
              </Badge>
            </div>
            <span className="text-xs text-muted-foreground">Preview only</span>
          </div>

          <div className="flex gap-1 overflow-x-auto border-b border-border bg-muted/20 p-2">
            {tabs.map(({ id, label, icon: Icon, active }) => (
              <span
                key={id}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium ${
                  active
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground"
                }`}
              >
                <Icon className="size-3.5" />
                {label}
              </span>
            ))}
          </div>

          <Card className="rounded-none border-0 shadow-none">
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Script · 3 scenes</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pb-6">
              {scriptScenes.map((scene) => (
                <div
                  key={scene.scene}
                  className="rounded-lg border border-border/80 bg-muted/20 p-4"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="flex size-7 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                      {scene.scene}
                    </span>
                    <Badge variant="outline">{scene.duration}</Badge>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed">
                    <span className="font-medium text-muted-foreground">
                      Narration:{" "}
                    </span>
                    {scene.narration}
                  </p>
                  <p className="mt-2 text-sm">
                    <span className="font-medium text-muted-foreground">
                      On screen:{" "}
                    </span>
                    {scene.onScreen}
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}
