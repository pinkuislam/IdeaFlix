"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  Clapperboard,
  Loader2,
  Plus,
  Save,
  Trash2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { EmptyState } from "@/components/common/empty-state";
import { useToast } from "@/components/ui/toaster";
import { saveStoryboard } from "@/lib/storyboard/actions";
import {
  emptyScene,
  renumberScenes,
  type StoryboardScene,
} from "@/lib/storyboard/schema";

/** A scene plus a stable client-only id used for React keys and reordering. */
type SceneRow = StoryboardScene & { _id: string };

let rowCounter = 0;
function nextRowId() {
  rowCounter += 1;
  return `scene-${rowCounter}`;
}

function withIds(scenes: StoryboardScene[]): SceneRow[] {
  return scenes.map((scene) => ({ ...scene, _id: nextRowId() }));
}

/** Strips client ids and renumbers so the payload matches what we persist. */
function toScenes(rows: SceneRow[]): StoryboardScene[] {
  return renumberScenes(
    rows.map((row) => ({
      scene_number: row.scene_number,
      duration: row.duration,
      voiceover: row.voiceover,
      visual: row.visual,
      on_screen_text: row.on_screen_text,
      camera: row.camera,
      image_prompt: row.image_prompt,
    })),
  );
}

function serialize(rows: SceneRow[]): string {
  return JSON.stringify(toScenes(rows));
}

interface StoryboardEditorProps {
  projectId: string;
  initialScenes: StoryboardScene[];
  /** True when scenes were derived from a plan and not yet persisted. */
  isDerived: boolean;
}

/**
 * Local-first storyboard editor. Holds all scenes in component state so editing
 * is instant; a single "Save" persists the whole set via the `saveStoryboard`
 * server action. Reordering uses up/down buttons (no drag-and-drop) to keep the
 * MVP simple and mobile-friendly.
 */
export function StoryboardEditor({
  projectId,
  initialScenes,
  isDerived,
}: StoryboardEditorProps) {
  const router = useRouter();
  const { success, error: toastError } = useToast();
  const [pending, startTransition] = React.useTransition();

  const [rows, setRows] = React.useState<SceneRow[]>(() =>
    withIds(initialScenes),
  );
  // Baseline reflects what is persisted; compared against current rows to know
  // whether there are unsaved changes. Derived (unsaved) scenes start dirty.
  const [baseline, setBaseline] = React.useState<string>(() =>
    isDerived ? "" : serialize(withIds(initialScenes)),
  );

  const dirty = serialize(rows) !== baseline;

  function updateField(
    id: string,
    field: keyof StoryboardScene,
    value: string,
  ) {
    setRows((current) =>
      current.map((row) => (row._id === id ? { ...row, [field]: value } : row)),
    );
  }

  function addScene() {
    setRows((current) => [
      ...current,
      { ...emptyScene(current.length + 1), _id: nextRowId() },
    ]);
  }

  function deleteScene(id: string) {
    setRows((current) => current.filter((row) => row._id !== id));
  }

  function move(index: number, direction: -1 | 1) {
    setRows((current) => {
      const target = index + direction;
      if (target < 0 || target >= current.length) return current;
      const next = [...current];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  function discard() {
    setRows(withIds(initialScenes));
    if (!isDerived) setBaseline(serialize(withIds(initialScenes)));
  }

  function handleSave() {
    const payload = toScenes(rows);
    startTransition(async () => {
      const result = await saveStoryboard(projectId, payload);
      if (result.ok) {
        setBaseline(JSON.stringify(payload));
        success(
          "Storyboard saved",
          `${payload.length} scene${payload.length === 1 ? "" : "s"} saved to this project.`,
        );
        router.refresh();
      } else {
        toastError("Could not save storyboard", result.error);
      }
    });
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">
          {rows.length} scene{rows.length === 1 ? "" : "s"}
          {isDerived ? (
            <span className="ml-2 rounded-full bg-amber-500/10 px-2 py-0.5 text-xs font-medium text-amber-600">
              Unsaved draft
            </span>
          ) : dirty ? (
            <span className="ml-2 rounded-full bg-amber-500/10 px-2 py-0.5 text-xs font-medium text-amber-600">
              Unsaved changes
            </span>
          ) : null}
        </p>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={discard}
            disabled={pending || !dirty}
          >
            Discard
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={handleSave}
            disabled={pending || !dirty}
          >
            {pending ? <Loader2 className="animate-spin" /> : <Save />}
            {pending ? "Saving…" : "Save storyboard"}
          </Button>
        </div>
      </div>

      {rows.length === 0 ? (
        <EmptyState
          icon={Clapperboard}
          title="No scenes yet"
          description="Add your first scene to start building this storyboard."
          action={
            <Button type="button" onClick={addScene}>
              <Plus /> Add scene
            </Button>
          }
        />
      ) : (
        <>
          <ol className="flex flex-col gap-4">
            {rows.map((row, index) => (
              <SceneCard
                key={row._id}
                row={row}
                index={index}
                total={rows.length}
                disabled={pending}
                onChange={updateField}
                onMove={move}
                onDelete={deleteScene}
              />
            ))}
          </ol>

          <div>
            <Button
              type="button"
              variant="outline"
              onClick={addScene}
              disabled={pending}
            >
              <Plus /> Add scene
            </Button>
          </div>
        </>
      )}
    </div>
  );
}

interface SceneCardProps {
  row: SceneRow;
  index: number;
  total: number;
  disabled: boolean;
  onChange: (id: string, field: keyof StoryboardScene, value: string) => void;
  onMove: (index: number, direction: -1 | 1) => void;
  onDelete: (id: string) => void;
}

function SceneCard({
  row,
  index,
  total,
  disabled,
  onChange,
  onMove,
  onDelete,
}: SceneCardProps) {
  const sceneNumber = index + 1;

  return (
    <li>
      <Card>
        <CardContent className="flex flex-col gap-4 p-4 sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                {sceneNumber}
              </span>
              <span className="text-sm font-medium">Scene {sceneNumber}</span>
            </div>
            <div className="flex items-center gap-1">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-8"
                aria-label="Move scene up"
                disabled={disabled || index === 0}
                onClick={() => onMove(index, -1)}
              >
                <ArrowUp className="size-4" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-8"
                aria-label="Move scene down"
                disabled={disabled || index === total - 1}
                onClick={() => onMove(index, 1)}
              >
                <ArrowDown className="size-4" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-8 text-muted-foreground hover:text-destructive"
                aria-label="Delete scene"
                disabled={disabled}
                onClick={() => onDelete(row._id)}
              >
                <Trash2 className="size-4" />
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field
              id={`${row._id}-duration`}
              label="Duration"
              value={row.duration}
              placeholder="e.g. 0:00–0:05"
              disabled={disabled}
              onChange={(value) => onChange(row._id, "duration", value)}
            />
            <Field
              id={`${row._id}-camera`}
              label="Camera"
              value={row.camera}
              placeholder="e.g. Slow push-in, eye level"
              disabled={disabled}
              onChange={(value) => onChange(row._id, "camera", value)}
            />
          </div>

          <TextField
            id={`${row._id}-visual`}
            label="Visual"
            value={row.visual}
            placeholder="What's on screen — the shot description."
            disabled={disabled}
            onChange={(value) => onChange(row._id, "visual", value)}
          />
          <TextField
            id={`${row._id}-voiceover`}
            label="Voiceover"
            value={row.voiceover}
            placeholder="Narration / spoken line for this scene."
            disabled={disabled}
            onChange={(value) => onChange(row._id, "voiceover", value)}
          />
          <TextField
            id={`${row._id}-on_screen_text`}
            label="On-screen text"
            value={row.on_screen_text}
            placeholder="Any text burned into the frame."
            disabled={disabled}
            onChange={(value) => onChange(row._id, "on_screen_text", value)}
          />
          <TextField
            id={`${row._id}-image_prompt`}
            label="Image prompt"
            value={row.image_prompt}
            placeholder="Prompt for generating this scene's image."
            disabled={disabled}
            onChange={(value) => onChange(row._id, "image_prompt", value)}
          />
        </CardContent>
      </Card>
    </li>
  );
}

function Field({
  id,
  label,
  value,
  placeholder,
  disabled,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  placeholder?: string;
  disabled: boolean;
  onChange: (value: string) => void;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        value={value}
        placeholder={placeholder}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

function TextField({
  id,
  label,
  value,
  placeholder,
  disabled,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  placeholder?: string;
  disabled: boolean;
  onChange: (value: string) => void;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Textarea
        id={id}
        value={value}
        placeholder={placeholder}
        disabled={disabled}
        className="min-h-16"
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
