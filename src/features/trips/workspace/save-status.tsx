"use client";

import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export type SavePhase = "idle" | "saving" | "error";

export function SaveStatus({
  dirty,
  phase,
  className,
}: {
  dirty: boolean;
  phase: SavePhase;
  className?: string;
}) {
  if (phase === "saving") {
    return (
      <p
        className={cn(
          "flex items-center gap-1.5 text-[0.68rem] font-medium text-muted-foreground",
          className,
        )}
        aria-live="polite"
      >
        <Loader2 aria-hidden className="size-3 animate-spin" />
        Saving changes…
      </p>
    );
  }

  if (phase === "error") {
    return (
      <p
        className={cn(
          "flex items-center gap-1.5 text-[0.68rem] font-medium text-destructive",
          className,
        )}
        aria-live="polite"
      >
        <AlertCircle aria-hidden className="size-3" />
        Not saved — try again
      </p>
    );
  }

  if (dirty) {
    return (
      <p
        className={cn(
          "flex items-center gap-1.5 text-[0.68rem] font-medium text-warning",
          className,
        )}
        aria-live="polite"
      >
        <span aria-hidden className="size-1.5 rounded-full bg-warning" />
        Unsaved changes
      </p>
    );
  }

  return (
    <p
      className={cn(
        "flex items-center gap-1.5 text-[0.68rem] font-medium text-success",
        className,
      )}
      aria-live="polite"
    >
      <CheckCircle2 aria-hidden className="size-3" />
      All changes saved
    </p>
  );
}
