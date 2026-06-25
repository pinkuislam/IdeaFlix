import type { VideoPlan } from "@/lib/ai/schema";
import { slugify } from "@/lib/ai/format";

/**
 * Shared, dependency-free helpers for exporting a generated video plan.
 *
 * These are pure functions used by every export format (JSON / PDF / DOCX) so
 * the document content, metadata and file naming stay consistent. They never
 * include internal database identifiers — only the human-facing plan and its
 * title / generated date.
 */

export type ExportFormat = "json" | "pdf" | "docx";

export const EXPORT_FORMATS: ExportFormat[] = ["json", "pdf", "docx"];

export function isExportFormat(value: string): value is ExportFormat {
  return (EXPORT_FORMATS as string[]).includes(value);
}

const EXTENSION: Record<ExportFormat, string> = {
  json: "json",
  pdf: "pdf",
  docx: "docx",
};

const MIME: Record<ExportFormat, string> = {
  json: "application/json",
  pdf: "application/pdf",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
};

export function mimeFor(format: ExportFormat): string {
  return MIME[format];
}

/** `2026-06-25` style stamp (UTC) from an ISO timestamp, for filenames. */
export function dateStamp(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toISOString().slice(0, 10);
}

/** Long, human-readable date for the document body, e.g. `June 25, 2026`. */
export function formatGeneratedDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

/**
 * User-friendly, filesystem-safe download name. No internal IDs — just the
 * slugified project title, a product tag and the generated date.
 *
 * e.g. `my-launch-video-visionscript-2026-06-25.pdf`
 */
export function exportFilename(
  title: string,
  format: ExportFormat,
  generatedAt: string,
): string {
  const slug = slugify(title) || "video-plan";
  const stamp = dateStamp(generatedAt);
  const base = stamp ? `${slug}-visionscript-${stamp}` : `${slug}-visionscript`;
  return `${base}.${EXTENSION[format]}`;
}

/**
 * The clean, ID-free JSON payload written to disk for the `json` format. Wraps
 * the validated plan with display metadata; contains no database identifiers.
 */
export function buildExportPayload(
  title: string,
  plan: VideoPlan,
  generatedAt: string,
) {
  return {
    title,
    generated_at: generatedAt,
    exported_at: new Date().toISOString(),
    overview: {
      concept: plan.concept,
      target_audience: plan.target_audience,
      audience_pain_point: plan.audience_pain_point,
      hook: plan.hook,
      call_to_action: plan.call_to_action,
    },
    script: plan.script,
    storyboard: plan.storyboard,
    image_prompts: plan.image_prompts,
    audio_script: plan.audio_script,
    video_prompt: plan.video_prompt,
    captions: plan.captions,
    hashtags: plan.hashtags,
    seo: {
      title: plan.seo_title,
      description: plan.description,
    },
  };
}

/** Pretty-printed JSON string for the `json` export format. */
export function buildExportJson(
  title: string,
  plan: VideoPlan,
  generatedAt: string,
): string {
  return JSON.stringify(buildExportPayload(title, plan, generatedAt), null, 2);
}

/** Normalizes a hashtag for display, ensuring a single leading `#`. */
export function normalizeHashtag(tag: string): string {
  const trimmed = tag.trim().replace(/^#+/, "");
  return trimmed ? `#${trimmed}` : "";
}
