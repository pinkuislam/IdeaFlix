import { z } from "zod";

import type {
  ProjectPlatform,
  ProjectStatus,
  VideoType,
} from "@/types/database";

// Enum values + human labels. These intentionally mirror the CHECK constraints
// in supabase/migrations/0002_project_brief_fields.sql — keep them in sync.

export const VIDEO_TYPE_OPTIONS: { value: VideoType; label: string }[] = [
  { value: "explainer", label: "Explainer" },
  { value: "tutorial", label: "Tutorial / How-to" },
  { value: "promo", label: "Promo" },
  { value: "advertisement", label: "Advertisement" },
  { value: "social", label: "Social short" },
  { value: "vlog", label: "Vlog" },
  { value: "product_demo", label: "Product demo" },
  { value: "educational", label: "Educational" },
  { value: "other", label: "Other" },
];

export const PLATFORM_OPTIONS: { value: ProjectPlatform; label: string }[] = [
  { value: "youtube", label: "YouTube" },
  { value: "youtube_shorts", label: "YouTube Shorts" },
  { value: "tiktok", label: "TikTok" },
  { value: "instagram", label: "Instagram" },
  { value: "facebook", label: "Facebook" },
  { value: "linkedin", label: "LinkedIn" },
  { value: "twitter", label: "X / Twitter" },
  { value: "other", label: "Other" },
];

export const STATUS_OPTIONS: { value: ProjectStatus; label: string }[] = [
  { value: "draft", label: "Draft" },
  { value: "in_progress", label: "In progress" },
  { value: "completed", label: "Completed" },
  { value: "archived", label: "Archived" },
];

const VIDEO_TYPE_LABELS = new Map(
  VIDEO_TYPE_OPTIONS.map((o) => [o.value, o.label]),
);
const PLATFORM_LABELS = new Map(PLATFORM_OPTIONS.map((o) => [o.value, o.label]));
const STATUS_LABELS = new Map(STATUS_OPTIONS.map((o) => [o.value, o.label]));

export function videoTypeLabel(value: VideoType | null | undefined): string {
  return (value && VIDEO_TYPE_LABELS.get(value)) || "—";
}

export function platformLabel(value: ProjectPlatform | null | undefined): string {
  return (value && PLATFORM_LABELS.get(value)) || "—";
}

export function statusLabel(value: ProjectStatus): string {
  return STATUS_LABELS.get(value) ?? value;
}

const VIDEO_TYPE_VALUES = VIDEO_TYPE_OPTIONS.map((o) => o.value) as [
  VideoType,
  ...VideoType[],
];
const PLATFORM_VALUES = PLATFORM_OPTIONS.map((o) => o.value) as [
  ProjectPlatform,
  ...ProjectPlatform[],
];
const STATUS_VALUES = STATUS_OPTIONS.map((o) => o.value) as [
  ProjectStatus,
  ...ProjectStatus[],
];

// Optional free-text field: trims, enforces a max length, and normalizes empty
// strings to `null` so they map cleanly onto nullable DB columns.
const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Must be ${max} characters or fewer.`)
    .transform((v) => (v.length > 0 ? v : null))
    .nullable()
    .default(null);

export const projectFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Title must be at least 2 characters.")
    .max(120, "Title must be 120 characters or fewer."),
  topic: z
    .string()
    .trim()
    .min(3, "Topic must be at least 3 characters.")
    .max(2000, "Topic must be 2000 characters or fewer."),
  video_type: z.enum(VIDEO_TYPE_VALUES, {
    message: "Please choose a video type.",
  }),
  platform: z.enum(PLATFORM_VALUES, {
    message: "Please choose a platform.",
  }),
  duration: optionalText(60),
  language: optionalText(60),
  tone: optionalText(120),
  audience: optionalText(200),
  style: optionalText(200),
  special_instructions: optionalText(2000),
  status: z.enum(STATUS_VALUES, {
    message: "Please choose a status.",
  }),
});

export type ProjectFormValues = z.infer<typeof projectFormSchema>;

export type ProjectFieldErrors = Partial<
  Record<keyof ProjectFormValues, string[]>
>;

// Field names the form renders (used to read FormData consistently).
export const PROJECT_FIELDS = [
  "title",
  "topic",
  "video_type",
  "platform",
  "duration",
  "language",
  "tone",
  "audience",
  "style",
  "special_instructions",
  "status",
] as const;

/**
 * Validates raw FormData against {@link projectFormSchema}. Returns either the
 * normalized values or a map of field errors suitable for `useActionState`.
 */
export function parseProjectForm(formData: FormData):
  | { success: true; data: ProjectFormValues }
  | { success: false; fieldErrors: ProjectFieldErrors } {
  const raw = Object.fromEntries(
    PROJECT_FIELDS.map((field) => [field, formData.get(field) ?? ""]),
  );

  const result = projectFormSchema.safeParse(raw);

  if (!result.success) {
    const fieldErrors = z.flattenError(result.error)
      .fieldErrors as ProjectFieldErrors;
    return { success: false, fieldErrors };
  }

  return { success: true, data: result.data };
}
