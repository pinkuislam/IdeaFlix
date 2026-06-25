"use client";

import * as React from "react";
import { useActionState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AlertTriangle, Loader2 } from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/toaster";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  PLATFORM_OPTIONS,
  STATUS_OPTIONS,
  VIDEO_TYPE_OPTIONS,
  type ProjectFieldErrors,
} from "@/lib/projects/schema";
import type { ProjectFormState } from "@/lib/projects/actions";
import type { Project } from "@/types/database";

type ProjectAction = (
  state: ProjectFormState,
  formData: FormData,
) => Promise<ProjectFormState>;

interface ProjectFormProps {
  action: ProjectAction;
  mode: "create" | "edit";
  defaultValues?: Project | null;
}

function FieldError({ messages }: { messages?: string[] }) {
  if (!messages?.length) return null;
  return <p className="text-xs text-destructive">{messages[0]}</p>;
}

interface FieldProps {
  id: string;
  label: string;
  required?: boolean;
  hint?: string;
  errors: ProjectFieldErrors;
  name: keyof ProjectFieldErrors;
  children: (invalid: boolean) => React.ReactNode;
}

function Field({ id, label, required, hint, errors, name, children }: FieldProps) {
  const messages = errors[name];
  const invalid = Boolean(messages?.length);
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id}>
        {label}
        {required ? <span className="ml-0.5 text-destructive">*</span> : null}
      </Label>
      {children(invalid)}
      {hint && !invalid ? (
        <p className="text-xs text-muted-foreground">{hint}</p>
      ) : null}
      <FieldError messages={messages} />
    </div>
  );
}

export function ProjectForm({ action, mode, defaultValues }: ProjectFormProps) {
  const [state, formAction, pending] = useActionState<
    ProjectFormState,
    FormData
  >(action, undefined);
  const router = useRouter();
  const { success, error: toastError } = useToast();
  const handledRef = React.useRef(false);

  React.useEffect(() => {
    if (state?.ok && state.projectId && !handledRef.current) {
      handledRef.current = true;
      success(
        mode === "create" ? "Project created" : "Project updated",
        mode === "create"
          ? "Your project is ready to go."
          : "Your changes have been saved.",
      );
      router.push(`/dashboard/projects/${state.projectId}`);
      router.refresh();
    }
  }, [state, mode, router, success]);

  React.useEffect(() => {
    if (state?.error) {
      toastError("Something went wrong", state.error);
    }
  }, [state, toastError]);

  const errors = state?.fieldErrors ?? {};
  const d = defaultValues;

  return (
    <form action={formAction} className="flex flex-col gap-6" noValidate>
      {state?.error ? (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive"
        >
          <AlertTriangle className="mt-0.5 size-4 shrink-0" />
          <span>{state.error}</span>
        </div>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>Project basics</CardTitle>
          <CardDescription>
            The essentials that describe what you&apos;re making.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Field
              id="title"
              name="title"
              label="Title"
              required
              errors={errors}
            >
              {(invalid) => (
                <Input
                  id="title"
                  name="title"
                  defaultValue={d?.title ?? ""}
                  placeholder="e.g. Launch teaser for our note-taking app"
                  aria-invalid={invalid}
                  required
                />
              )}
            </Field>
          </div>

          <div className="sm:col-span-2">
            <Field
              id="topic"
              name="topic"
              label="Topic"
              required
              hint="What is the video about? A sentence or two is plenty."
              errors={errors}
            >
              {(invalid) => (
                <Textarea
                  id="topic"
                  name="topic"
                  defaultValue={d?.topic ?? ""}
                  placeholder="Introduce our app to busy professionals and show how it saves time."
                  aria-invalid={invalid}
                  required
                />
              )}
            </Field>
          </div>

          <Field
            id="video_type"
            name="video_type"
            label="Video type"
            required
            errors={errors}
          >
            {(invalid) => (
              <Select
                id="video_type"
                name="video_type"
                defaultValue={d?.video_type ?? ""}
                aria-invalid={invalid}
                required
              >
                <option value="" disabled>
                  Select a type…
                </option>
                {VIDEO_TYPE_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </Select>
            )}
          </Field>

          <Field
            id="platform"
            name="platform"
            label="Platform"
            required
            errors={errors}
          >
            {(invalid) => (
              <Select
                id="platform"
                name="platform"
                defaultValue={d?.platform ?? ""}
                aria-invalid={invalid}
                required
              >
                <option value="" disabled>
                  Select a platform…
                </option>
                {PLATFORM_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </Select>
            )}
          </Field>

          <Field
            id="duration"
            name="duration"
            label="Duration"
            hint="e.g. 30s, 60 seconds, 3 min"
            errors={errors}
          >
            {(invalid) => (
              <Input
                id="duration"
                name="duration"
                defaultValue={d?.duration ?? ""}
                placeholder="30s"
                aria-invalid={invalid}
              />
            )}
          </Field>

          <Field
            id="language"
            name="language"
            label="Language"
            errors={errors}
          >
            {(invalid) => (
              <Input
                id="language"
                name="language"
                defaultValue={d?.language ?? (mode === "create" ? "English" : "")}
                placeholder="English"
                aria-invalid={invalid}
              />
            )}
          </Field>

          <Field id="status" name="status" label="Status" required errors={errors}>
            {(invalid) => (
              <Select
                id="status"
                name="status"
                defaultValue={d?.status ?? "draft"}
                aria-invalid={invalid}
                required
              >
                {STATUS_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </Select>
            )}
          </Field>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Creative direction</CardTitle>
          <CardDescription>
            Optional context that shapes the generated script.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <Field id="audience" name="audience" label="Audience" errors={errors}>
            {(invalid) => (
              <Input
                id="audience"
                name="audience"
                defaultValue={d?.audience ?? ""}
                placeholder="Busy knowledge workers, 25–45"
                aria-invalid={invalid}
              />
            )}
          </Field>

          <Field id="tone" name="tone" label="Tone" errors={errors}>
            {(invalid) => (
              <Input
                id="tone"
                name="tone"
                defaultValue={d?.tone ?? ""}
                placeholder="Confident and upbeat"
                aria-invalid={invalid}
              />
            )}
          </Field>

          <div className="sm:col-span-2">
            <Field id="style" name="style" label="Style" errors={errors}>
              {(invalid) => (
                <Input
                  id="style"
                  name="style"
                  defaultValue={d?.style ?? ""}
                  placeholder="Modern, clean, bold typography"
                  aria-invalid={invalid}
                />
              )}
            </Field>
          </div>

          <div className="sm:col-span-2">
            <Field
              id="special_instructions"
              name="special_instructions"
              label="Special instructions"
              hint="Anything the AI must include or avoid."
              errors={errors}
            >
              {(invalid) => (
                <Textarea
                  id="special_instructions"
                  name="special_instructions"
                  defaultValue={d?.special_instructions ?? ""}
                  placeholder="Mention the free trial. Keep it under 30 seconds."
                  aria-invalid={invalid}
                />
              )}
            </Field>
          </div>
        </CardContent>
      </Card>

      <div className="flex items-center justify-end gap-3">
        <Link
          href={
            mode === "edit" && d
              ? `/dashboard/projects/${d.id}`
              : "/dashboard/projects"
          }
          className={buttonVariants({ variant: "outline" })}
        >
          Cancel
        </Link>
        <Button type="submit" disabled={pending}>
          {pending ? (
            <>
              <Loader2 className="animate-spin" />
              {mode === "create" ? "Creating…" : "Saving…"}
            </>
          ) : mode === "create" ? (
            "Create project"
          ) : (
            "Save changes"
          )}
        </Button>
      </div>
    </form>
  );
}
