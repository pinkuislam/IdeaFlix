"use client";

import * as React from "react";
import { Check, Copy } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface CopyButtonProps {
  /** Text to write to the clipboard. */
  value: string;
  label?: string;
  className?: string;
}

/**
 * Small ghost button that copies `value` to the clipboard and briefly confirms.
 */
export function CopyButton({ value, label = "Copy", className }: CopyButtonProps) {
  const [copied, setCopied] = React.useState(false);
  const timeoutRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(
    () => () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    },
    [],
  );

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard access can fail (insecure context / denied permission).
      // Silently ignore — copy is a convenience, not critical.
    }
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={handleCopy}
      className={cn("text-muted-foreground", className)}
      aria-label={label}
    >
      {copied ? (
        <Check className="text-emerald-500" />
      ) : (
        <Copy />
      )}
      {copied ? "Copied" : label}
    </Button>
  );
}
