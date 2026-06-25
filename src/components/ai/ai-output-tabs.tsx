"use client";

import * as React from "react";
import {
  AlignLeft,
  Clapperboard,
  Download,
  FileJson,
  FileText,
  FileType,
  Hash,
  ImageIcon,
  LayoutGrid,
  Music,
  Search,
  Video,
} from "lucide-react";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CopyButton } from "@/components/ai/copy-button";
import { RegenerateButton } from "@/components/ai/regenerate-button";
import type { LatestVideoPlan } from "@/lib/ai/queries";
import {
  buildSectionText,
  buildPlanMarkdown,
  slugify,
} from "@/lib/ai/format";

function formatDate(iso: string) {
  return new Date(iso).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function SceneNumber({ n }: { n: number }) {
  return (
    <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
      {n}
    </span>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <p className="text-sm">
      <span className="font-medium text-muted-foreground">{label}: </span>
      <span className="text-foreground">{value}</span>
    </p>
  );
}

/**
 * Card with a title and section-level actions (copy + regenerate placeholder).
 */
function SectionCard({
  title,
  copyText,
  regenerateSection,
  children,
}: {
  title: string;
  copyText: string;
  regenerateSection: string;
  children: React.ReactNode;
}) {
  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between gap-2 space-y-0">
        <CardTitle>{title}</CardTitle>
        <div className="flex shrink-0 items-center gap-1">
          <CopyButton value={copyText} />
          <RegenerateButton section={regenerateSection} />
        </div>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

const TABS = [
  { value: "overview", label: "Overview", icon: LayoutGrid },
  { value: "script", label: "Script", icon: AlignLeft },
  { value: "storyboard", label: "Storyboard", icon: Clapperboard },
  { value: "image_prompts", label: "Image Prompts", icon: ImageIcon },
  { value: "audio_script", label: "Audio Script", icon: Music },
  { value: "video_prompt", label: "Video Prompt", icon: Video },
  { value: "captions", label: "Captions & SEO", icon: Hash },
  { value: "export", label: "Export", icon: Download },
] as const;

interface AiOutputTabsProps {
  data: LatestVideoPlan;
  projectId: string;
  projectTitle: string;
}

/**
 * Tabbed presentation of a generated video plan. Renders the already-validated
 * `LatestVideoPlan` — does not call the generation engine. Per-section copy
 * buttons and regeneration placeholders live in each section card; the working
 * project-level regeneration lives in the page header.
 */
export function AiOutputTabs({
  data,
  projectId,
  projectTitle,
}: AiOutputTabsProps) {
  const { plan } = data;

  function downloadMarkdown(content: string) {
    const blob = new Blob([content], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${slugify(projectTitle) || "video-plan"}.md`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  }

  function exportHref(format: "json" | "pdf" | "docx") {
    return `/api/projects/${projectId}/export?format=${format}`;
  }

  const planJson = React.useMemo(() => JSON.stringify(plan, null, 2), [plan]);
  const planMarkdown = React.useMemo(
    () => buildPlanMarkdown(projectTitle, plan),
    [projectTitle, plan],
  );

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        <Badge variant="success">v{data.version}</Badge>
        {data.model ? <Badge variant="outline">{data.model}</Badge> : null}
        {data.tokensUsed ? (
          <Badge variant="outline">{data.tokensUsed} tokens</Badge>
        ) : null}
        <span>Generated {formatDate(data.createdAt)}</span>
      </div>

      <Tabs defaultValue="overview">
        <TabsList>
          {TABS.map(({ value, label, icon: Icon }) => (
            <TabsTrigger key={value} value={value}>
              <Icon className="size-4" />
              {label}
            </TabsTrigger>
          ))}
        </TabsList>

        {/* Overview --------------------------------------------------------- */}
        <TabsContent value="overview">
          <SectionCard
            title="Overview"
            regenerateSection="overview"
            copyText={buildSectionText.overview(plan)}
          >
            <div className="flex flex-col gap-4">
              <div>
                <h3 className="text-sm font-semibold">Concept</h3>
                <p className="mt-1 whitespace-pre-wrap text-sm text-muted-foreground">
                  {plan.concept}
                </p>
              </div>
              <div>
                <h3 className="text-sm font-semibold">Target audience</h3>
                <p className="mt-1 whitespace-pre-wrap text-sm text-muted-foreground">
                  {plan.target_audience}
                </p>
              </div>
              {plan.audience_pain_point ? (
                <div>
                  <h3 className="text-sm font-semibold">Audience pain point</h3>
                  <p className="mt-1 whitespace-pre-wrap text-sm text-muted-foreground">
                    {plan.audience_pain_point}
                  </p>
                </div>
              ) : null}
              <div>
                <h3 className="text-sm font-semibold">Hook (first 3 seconds)</h3>
                <p className="mt-1 whitespace-pre-wrap text-sm text-muted-foreground">
                  {plan.hook}
                </p>
              </div>
            </div>
          </SectionCard>
        </TabsContent>

        {/* Script ----------------------------------------------------------- */}
        <TabsContent value="script">
          <SectionCard
            title="Script — scene by scene"
            regenerateSection="script"
            copyText={buildSectionText.script(plan)}
          >
            {plan.script.length ? (
              <div className="flex flex-col gap-4">
                {plan.script.map((scene) => (
                  <div
                    key={`script-${scene.scene_number}`}
                    className="flex gap-3 border-b border-border pb-4 last:border-0 last:pb-0"
                  >
                    <SceneNumber n={scene.scene_number} />
                    <div className="flex flex-col gap-1">
                      <span className="text-xs font-medium text-muted-foreground">
                        {scene.duration}
                      </span>
                      <p className="whitespace-pre-wrap text-sm text-foreground">
                        {scene.narration}
                      </p>
                      {scene.on_screen_text ? (
                        <p className="text-sm text-muted-foreground">
                          <span className="font-medium">On-screen: </span>
                          {scene.on_screen_text}
                        </p>
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <EmptySection label="script scenes" />
            )}
          </SectionCard>
        </TabsContent>

        {/* Storyboard (scene table) ----------------------------------------- */}
        <TabsContent value="storyboard">
          <SectionCard
            title="Storyboard"
            regenerateSection="storyboard"
            copyText={buildSectionText.storyboard(plan)}
          >
            {plan.storyboard.length ? (
              <div className="-mx-2 overflow-x-auto sm:mx-0">
                <table className="w-full min-w-[640px] border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted-foreground">
                      <th className="w-14 px-2 py-2 font-medium">Scene</th>
                      <th className="px-2 py-2 font-medium">Shot description</th>
                      <th className="px-2 py-2 font-medium">Camera</th>
                      <th className="px-2 py-2 font-medium">Composition</th>
                      <th className="px-2 py-2 font-medium">Mood</th>
                    </tr>
                  </thead>
                  <tbody>
                    {plan.storyboard.map((shot) => (
                      <tr
                        key={`shot-${shot.scene_number}`}
                        className="border-b border-border align-top last:border-0"
                      >
                        <td className="px-2 py-3">
                          <SceneNumber n={shot.scene_number} />
                        </td>
                        <td className="px-2 py-3 text-foreground">
                          {shot.shot_description}
                        </td>
                        <td className="px-2 py-3 text-muted-foreground">
                          {shot.camera}
                        </td>
                        <td className="px-2 py-3 text-muted-foreground">
                          {shot.composition}
                        </td>
                        <td className="px-2 py-3 text-muted-foreground">
                          {shot.mood}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <EmptySection label="storyboard shots" />
            )}
          </SectionCard>
        </TabsContent>

        {/* Image prompts ---------------------------------------------------- */}
        <TabsContent value="image_prompts">
          <SectionCard
            title="Image prompts"
            regenerateSection="image prompts"
            copyText={buildSectionText.image_prompts(plan)}
          >
            {plan.image_prompts.length ? (
              <div className="flex flex-col gap-4">
                {plan.image_prompts.map((item) => (
                  <div
                    key={`img-${item.scene_number}`}
                    className="flex gap-3 border-b border-border pb-4 last:border-0 last:pb-0"
                  >
                    <SceneNumber n={item.scene_number} />
                    <div className="flex w-full flex-col gap-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className="whitespace-pre-wrap text-sm text-foreground">
                          {item.prompt}
                        </p>
                        <CopyButton value={item.prompt} label="" />
                      </div>
                      <Field label="Negative" value={item.negative_prompt} />
                      <Field label="Aspect ratio" value={item.aspect_ratio} />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <EmptySection label="image prompts" />
            )}
          </SectionCard>
        </TabsContent>

        {/* Audio script ----------------------------------------------------- */}
        <TabsContent value="audio_script">
          <SectionCard
            title="Audio script"
            regenerateSection="audio script"
            copyText={buildSectionText.audio_script(plan)}
          >
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <Field
                  label="Narration language"
                  value={plan.audio_script.narration_language}
                />
                <Field
                  label="Background music"
                  value={plan.audio_script.background_music}
                />
                {plan.audio_script.sound_effects.length ? (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-sm font-medium text-muted-foreground">
                      SFX:
                    </span>
                    {plan.audio_script.sound_effects.map((sfx, i) => (
                      <Badge key={`sfx-${i}`} variant="secondary">
                        {sfx}
                      </Badge>
                    ))}
                  </div>
                ) : null}
              </div>
              <div className="flex flex-col gap-3">
                {plan.audio_script.voiceover.map((line) => (
                  <div
                    key={`vo-${line.scene_number}`}
                    className="flex gap-3 border-b border-border pb-3 last:border-0 last:pb-0"
                  >
                    <SceneNumber n={line.scene_number} />
                    <div className="flex flex-col gap-0.5">
                      <p className="text-sm text-foreground">{line.text}</p>
                      <span className="text-xs text-muted-foreground">
                        Tone: {line.tone}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </SectionCard>
        </TabsContent>

        {/* Video prompt ----------------------------------------------------- */}
        <TabsContent value="video_prompt">
          <SectionCard
            title="Video prompts"
            regenerateSection="video prompts"
            copyText={buildSectionText.video_prompt(plan)}
          >
            {plan.video_prompt.length ? (
              <div className="flex flex-col gap-4">
                {plan.video_prompt.map((item) => (
                  <div
                    key={`vid-${item.scene_number}`}
                    className="flex gap-3 border-b border-border pb-4 last:border-0 last:pb-0"
                  >
                    <SceneNumber n={item.scene_number} />
                    <div className="flex w-full flex-col gap-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className="whitespace-pre-wrap text-sm text-foreground">
                          {item.prompt}
                        </p>
                        <CopyButton value={item.prompt} label="" />
                      </div>
                      <Field label="Motion" value={item.motion} />
                      <Field label="Duration" value={item.duration} />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <EmptySection label="video prompts" />
            )}
          </SectionCard>
        </TabsContent>

        {/* Captions & SEO --------------------------------------------------- */}
        <TabsContent value="captions">
          <SectionCard
            title="Captions & SEO"
            regenerateSection="captions & SEO"
            copyText={buildSectionText.captions(plan)}
          >
            <div className="flex flex-col gap-4">
              <div>
                <h3 className="text-sm font-semibold">SEO title</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  {plan.seo_title}
                </p>
              </div>
              <div>
                <h3 className="text-sm font-semibold">Description</h3>
                <p className="mt-1 whitespace-pre-wrap text-sm text-muted-foreground">
                  {plan.description}
                </p>
              </div>
              {plan.captions.length ? (
                <div>
                  <h3 className="text-sm font-semibold">Caption options</h3>
                  <ul className="mt-1 flex flex-col gap-2">
                    {plan.captions.map((caption, i) => (
                      <li
                        key={`cap-${i}`}
                        className="flex items-start justify-between gap-2 rounded-md bg-muted/50 p-2"
                      >
                        <span className="whitespace-pre-wrap text-sm text-foreground">
                          {caption}
                        </span>
                        <CopyButton value={caption} label="" />
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
              {plan.hashtags.length ? (
                <div className="flex flex-wrap gap-1.5">
                  {plan.hashtags.map((tag, i) => (
                    <Badge key={`tag-${i}`} variant="accent">
                      {tag.startsWith("#") ? tag : `#${tag}`}
                    </Badge>
                  ))}
                </div>
              ) : null}
              {plan.call_to_action ? (
                <div>
                  <h3 className="text-sm font-semibold">Call to action</h3>
                  <p className="mt-1 whitespace-pre-wrap text-sm text-muted-foreground">
                    {plan.call_to_action}
                  </p>
                </div>
              ) : null}
            </div>
          </SectionCard>
        </TabsContent>

        {/* Export ----------------------------------------------------------- */}
        <TabsContent value="export">
          <Card>
            <CardHeader>
              <CardTitle>Export</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-6">
              <p className="text-sm text-muted-foreground">
                Download this plan as a polished document or structured data.
                Files are generated on the server, titled and dated, and ready to
                share with your team or production tools.
              </p>

              <div className="flex flex-col gap-3 rounded-lg border border-border p-4">
                <div className="flex items-center gap-2">
                  <FileText className="size-4 text-muted-foreground" />
                  <span className="text-sm font-medium">PDF</span>
                </div>
                <p className="text-sm text-muted-foreground">
                  Clean, paginated document with every section — best for
                  reviewing and sharing.
                </p>
                <div className="flex flex-wrap gap-2">
                  <a
                    href={exportHref("pdf")}
                    className={buttonVariants({ variant: "default", size: "sm" })}
                  >
                    <Download />
                    Download .pdf
                  </a>
                </div>
              </div>

              <div className="flex flex-col gap-3 rounded-lg border border-border p-4">
                <div className="flex items-center gap-2">
                  <FileType className="size-4 text-muted-foreground" />
                  <span className="text-sm font-medium">Word (DOCX)</span>
                </div>
                <p className="text-sm text-muted-foreground">
                  Editable Word document — open and refine in Word, Google Docs
                  or Pages.
                </p>
                <div className="flex flex-wrap gap-2">
                  <a
                    href={exportHref("docx")}
                    className={buttonVariants({ variant: "outline", size: "sm" })}
                  >
                    <Download />
                    Download .docx
                  </a>
                </div>
              </div>

              <div className="flex flex-col gap-3 rounded-lg border border-border p-4">
                <div className="flex items-center gap-2">
                  <FileJson className="size-4 text-muted-foreground" />
                  <span className="text-sm font-medium">JSON</span>
                </div>
                <p className="text-sm text-muted-foreground">
                  Structured data for programmatic use.
                </p>
                <div className="flex flex-wrap gap-2">
                  <CopyButton value={planJson} label="Copy JSON" />
                  <a
                    href={exportHref("json")}
                    className={buttonVariants({ variant: "outline", size: "sm" })}
                  >
                    <Download />
                    Download .json
                  </a>
                </div>
              </div>

              <div className="flex flex-col gap-3 rounded-lg border border-border p-4">
                <div className="flex items-center gap-2">
                  <AlignLeft className="size-4 text-muted-foreground" />
                  <span className="text-sm font-medium">Markdown</span>
                </div>
                <p className="text-sm text-muted-foreground">
                  Human-readable text with every section.
                </p>
                <div className="flex flex-wrap gap-2">
                  <CopyButton value={planMarkdown} label="Copy Markdown" />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => downloadMarkdown(planMarkdown)}
                  >
                    <Download />
                    Download .md
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function EmptySection({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-2 py-6 text-sm text-muted-foreground">
      <Search className="size-4" />
      No {label} in this generation.
    </div>
  );
}
