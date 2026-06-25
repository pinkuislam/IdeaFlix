"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Trash2, Loader2, AlertTriangle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toaster";
import { deleteProject } from "@/lib/projects/actions";

interface DeleteProjectDialogProps {
  projectId: string;
  projectTitle: string;
}

export function DeleteProjectDialog({
  projectId,
  projectTitle,
}: DeleteProjectDialogProps) {
  const [open, setOpen] = React.useState(false);
  const [pending, startTransition] = React.useTransition();
  const router = useRouter();
  const { success, error: toastError } = useToast();

  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !pending) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, pending]);

  function handleConfirm() {
    startTransition(async () => {
      const result = await deleteProject(projectId);
      if (result?.ok) {
        setOpen(false);
        success("Project deleted", `"${projectTitle}" was removed.`);
        router.push("/dashboard/projects");
        router.refresh();
      } else {
        toastError("Could not delete project", result?.error);
      }
    });
  }

  return (
    <>
      <Button variant="destructive" onClick={() => setOpen(true)}>
        <Trash2 />
        Delete
      </Button>

      {open ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-project-title"
          className="fixed inset-0 z-[90] flex items-center justify-center p-4"
        >
          <div
            className="absolute inset-0 bg-foreground/40"
            onClick={() => (pending ? null : setOpen(false))}
          />
          <div className="relative w-full max-w-md rounded-xl border border-border bg-card p-6 shadow-xl">
            <div className="flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-destructive/10 text-destructive">
                <AlertTriangle className="size-5" />
              </span>
              <div className="flex flex-col gap-1">
                <h2
                  id="delete-project-title"
                  className="text-base font-semibold"
                >
                  Delete this project?
                </h2>
                <p className="text-sm text-muted-foreground">
                  You&apos;re about to permanently delete{" "}
                  <span className="font-medium text-foreground">
                    {projectTitle}
                  </span>
                  . This action cannot be undone.
                </p>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => setOpen(false)}
                disabled={pending}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={handleConfirm}
                disabled={pending}
              >
                {pending ? (
                  <>
                    <Loader2 className="animate-spin" />
                    Deleting…
                  </>
                ) : (
                  "Delete project"
                )}
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
