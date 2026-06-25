import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { LatestVideoPlan } from "@/lib/ai/queries";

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
 * Read-only presentation of a generated video production plan. Pure server
 * component — receives an already-validated `VideoPlan`.
 */
export function VideoPlanView({ data }: { data: LatestVideoPlan }) {
  const { plan } = data;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        <Badge variant="success">v{data.version}</Badge>
        {data.model ? <Badge variant="outline">{data.model}</Badge> : null}
        {data.tokensUsed ? (
          <Badge variant="outline">{data.tokensUsed} tokens</Badge>
        ) : null}
        <span>Generated {formatDate(data.createdAt)}</span>
      </div>

      {/* Overview */}
      <Card>
        <CardHeader>
          <CardTitle>Overview</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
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
          <div>
            <h3 className="text-sm font-semibold">Hook</h3>
            <p className="mt-1 whitespace-pre-wrap text-sm text-muted-foreground">
              {plan.hook}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Script */}
      <Card>
        <CardHeader>
          <CardTitle>Script — scene by scene</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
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
        </CardContent>
      </Card>

      {/* Storyboard */}
      <Card>
        <CardHeader>
          <CardTitle>Storyboard</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {plan.storyboard.map((shot) => (
            <div
              key={`shot-${shot.scene_number}`}
              className="flex gap-3 border-b border-border pb-4 last:border-0 last:pb-0"
            >
              <SceneNumber n={shot.scene_number} />
              <div className="flex flex-col gap-1">
                <p className="text-sm text-foreground">
                  {shot.shot_description}
                </p>
                <Field label="Camera" value={shot.camera} />
                <Field label="Composition" value={shot.composition} />
                <Field label="Mood" value={shot.mood} />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Image prompts */}
        <Card>
          <CardHeader>
            <CardTitle>Image prompts</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {plan.image_prompts.map((item) => (
              <div
                key={`img-${item.scene_number}`}
                className="flex gap-3 border-b border-border pb-4 last:border-0 last:pb-0"
              >
                <SceneNumber n={item.scene_number} />
                <div className="flex flex-col gap-1">
                  <p className="whitespace-pre-wrap text-sm text-foreground">
                    {item.prompt}
                  </p>
                  <Field label="Negative" value={item.negative_prompt} />
                  <Field label="Aspect ratio" value={item.aspect_ratio} />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Video prompts */}
        <Card>
          <CardHeader>
            <CardTitle>Video prompts</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {plan.video_prompt.map((item) => (
              <div
                key={`vid-${item.scene_number}`}
                className="flex gap-3 border-b border-border pb-4 last:border-0 last:pb-0"
              >
                <SceneNumber n={item.scene_number} />
                <div className="flex flex-col gap-1">
                  <p className="whitespace-pre-wrap text-sm text-foreground">
                    {item.prompt}
                  </p>
                  <Field label="Motion" value={item.motion} />
                  <Field label="Duration" value={item.duration} />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Audio script */}
      <Card>
        <CardHeader>
          <CardTitle>Audio script</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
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
        </CardContent>
      </Card>

      {/* Distribution: captions, hashtags, SEO */}
      <Card>
        <CardHeader>
          <CardTitle>Captions &amp; distribution</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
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
                    className="whitespace-pre-wrap rounded-md bg-muted/50 p-2 text-sm text-foreground"
                  >
                    {caption}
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
        </CardContent>
      </Card>
    </div>
  );
}
