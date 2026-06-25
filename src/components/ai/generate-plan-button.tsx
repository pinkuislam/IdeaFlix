"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Sparkles, Loader2, RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toaster";
import { generateVideoPlanAction } from "@/lib/ai/actions";

interface GeneratePlanButtonProps {
  projectId: string;
  hasPlan?: boolean;
  atLimit?: boolean;
}

/**
 * Triggers a server-side Gemini generation via the server action. The model is
 * never called from the client — this only invokes the action and refreshes the
 * route so the freshly-saved plan is rendered.
 */
export function GeneratePlanButton({
  projectId,
  hasPlan = false,
  atLimit = false,
}: GeneratePlanButtonProps) {
  const [pending, startTransition] = React.useTransition();
  const router = useRouter();
  const { success, error: toastError } = useToast();

  function handleGenerate() {
    startTransition(async () => {
      const result = await generateVideoPlanAction(projectId);
      if (result.ok) {
        success(
          hasPlan ? "Plan regenerated" : "Plan generated",
          "Your video production plan is ready.",
        );
        router.refresh();
      } else if (result.quotaExceeded) {
        toastError("Monthly limit reached", result.error);
      } else {
        toastError("Generation failed", result.error);
      }
    });
  }

  return (
    <Button
      variant={hasPlan ? "outline" : "default"}
      size="sm"
      onClick={handleGenerate}
      disabled={pending || atLimit}
      title={
        atLimit
          ? "You've reached your monthly generation limit. Upgrade your plan to continue."
          : undefined
      }
    >
      {pending ? (
        <>
          <Loader2 className="animate-spin" />
          Generating…
        </>
      ) : hasPlan ? (
        <>
          <RefreshCw />
          Regenerate plan
        </>
      ) : (
        <>
          <Sparkles />
          Generate plan
        </>
      )}
    </Button>
  );
}
