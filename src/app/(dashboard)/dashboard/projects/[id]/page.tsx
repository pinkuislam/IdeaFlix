import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Pencil, Sparkles } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PageHeader } from "@/components/common/page-header";
import { EmptyState } from "@/components/common/empty-state";
import { StatusBadge } from "@/components/projects/status-badge";
import { DeleteProjectDialog } from "@/components/projects/delete-project-dialog";
import { GeneratePlanButton } from "@/components/ai/generate-plan-button";
import { AiOutputTabs } from "@/components/ai/ai-output-tabs";
import { StoryboardEditor } from "@/components/storyboard/storyboard-editor";
import { getUserUsageSummary } from "@/lib/billing/queries";
import { requireUser } from "@/lib/auth/dal";
import { getProject } from "@/lib/projects/queries";
import { getLatestVideoPlan } from "@/lib/ai/queries";
import { getStoryboardForProject } from "@/lib/storyboard/queries";
import {
  platformLabel,
  videoTypeLabel,
} from "@/lib/projects/schema";

export const metadata = {
  title: "Project — VisionScript AI",
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function DetailRow({
  label,
  value,
  multiline,
}: {
  label: string;
  value?: string | null;
  multiline?: boolean;
}) {
  const text = value?.trim();
  return (
    <div className="flex flex-col gap-1 border-b border-border py-3 last:border-0 sm:flex-row sm:gap-4">
      <dt className="w-44 shrink-0 text-sm font-medium text-muted-foreground">
        {label}
      </dt>
      <dd
        className={
          multiline
            ? "whitespace-pre-wrap text-sm text-foreground"
            : "text-sm text-foreground"
        }
      >
        {text || <span className="text-muted-foreground">—</span>}
      </dd>
    </div>
  );
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await requireUser();
  const [project, latestPlan, storyboard, usage] = await Promise.all([
    getProject(id),
    getLatestVideoPlan(id),
    getStoryboardForProject(id),
    getUserUsageSummary(user.id),
  ]);

  if (!project) {
    notFound();
  }

  const atLimit = usage?.isAtLimit ?? false;

  return (
    <div className="flex flex-col">
      <Link
        href="/dashboard/projects"
        className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> Back to projects
      </Link>

      <PageHeader
        title={project.title}
        description={`Created ${formatDate(project.created_at)}`}
        actions={
          <>
            <GeneratePlanButton
              projectId={project.id}
              hasPlan={Boolean(latestPlan)}
              atLimit={atLimit}
            />
            <Link
              href={`/dashboard/projects/${project.id}/edit`}
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              <Pencil /> Edit
            </Link>
            <DeleteProjectDialog
              projectId={project.id}
              projectTitle={project.title}
            />
          </>
        }
      />

      <div className="mb-6 flex items-center gap-3">
        <StatusBadge status={project.status} />
        <span className="text-xs text-muted-foreground">
          Updated {formatDate(project.updated_at)}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Brief</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="flex flex-col">
              <DetailRow label="Topic" value={project.topic} multiline />
              <DetailRow
                label="Special instructions"
                value={project.special_instructions}
                multiline
              />
            </dl>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Details</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="flex flex-col">
              <DetailRow
                label="Video type"
                value={videoTypeLabel(project.video_type)}
              />
              <DetailRow
                label="Platform"
                value={platformLabel(project.platform)}
              />
              <DetailRow label="Duration" value={project.duration} />
              <DetailRow label="Language" value={project.language} />
              <DetailRow label="Audience" value={project.audience} />
              <DetailRow label="Tone" value={project.tone} />
              <DetailRow label="Style" value={project.style} />
            </dl>
          </CardContent>
        </Card>
      </div>

      <div className="mt-8">
        <h2 className="mb-4 text-lg font-semibold tracking-tight">AI output</h2>
        {latestPlan ? (
          <AiOutputTabs
            data={latestPlan}
            projectId={project.id}
            projectTitle={project.title}
          />
        ) : (
          <EmptyState
            icon={Sparkles}
            title="No generation yet"
            description="Generate a production-ready, scene-by-scene video plan from this brief with VisionScript AI."
            action={
              <GeneratePlanButton
                projectId={project.id}
                hasPlan={false}
                atLimit={atLimit}
              />
            }
          />
        )}
      </div>

      <div className="mt-8">
        <div className="mb-4 flex flex-col gap-1">
          <h2 className="text-lg font-semibold tracking-tight">Storyboard</h2>
          <p className="text-sm text-muted-foreground">
            Review and edit each scene, then save it to this project.
          </p>
        </div>
        <StoryboardEditor
          projectId={project.id}
          initialScenes={storyboard.scenes}
          isDerived={storyboard.source === "derived"}
        />
      </div>
    </div>
  );
}
