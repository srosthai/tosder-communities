"use client";

import { useState, useTransition } from "react";
import { Bookmark, Heart } from "lucide-react";
import { toast } from "sonner";
import { toggleLikeAction, toggleSaveAction } from "@/features/engagement/actions";
import { cn } from "@/lib/utils";

export function SaveTemplateButton({
  templateId,
  initialSaved,
  className,
  label = false,
}: {
  templateId: string;
  initialSaved: boolean;
  className?: string;
  label?: boolean;
}) {
  const [saved, setSaved] = useState(initialSaved);
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={pending}
      aria-label={saved ? "Remove from saved templates" : "Save template"}
      aria-pressed={saved}
      onClick={() =>
        startTransition(async () => {
          const result = await toggleSaveAction(templateId);
          if ("error" in result) {
            toast.error(result.error);
            return;
          }
          setSaved(result.saved);
          window.dispatchEvent(new Event("tosder:saved-templates-changed"));
          toast.success(result.saved ? "Saved to My Trips." : "Removed from saved.");
        })
      }
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-lg border px-3 text-sm font-medium transition-colors disabled:opacity-60",
        saved
          ? "border-warning/40 bg-warning/15 text-warning"
          : "border-line bg-card text-slate hover:border-travel/40 hover:text-navy",
        className,
      )}
    >
      <Bookmark className={cn("size-4", saved && "fill-current")} />
      {label && (saved ? "Saved" : "Save")}
    </button>
  );
}

export function LikeTemplateButton({
  templateId,
  initialLiked,
  initialCount,
  className,
}: {
  templateId: string;
  initialLiked: boolean;
  initialCount: number;
  className?: string;
}) {
  const [liked, setLiked] = useState(initialLiked);
  const [count, setCount] = useState(initialCount);
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={pending}
      aria-label={liked ? "Unlike template" : "Like template"}
      aria-pressed={liked}
      onClick={() =>
        startTransition(async () => {
          const result = await toggleLikeAction(templateId);
          if ("error" in result) {
            toast.error(result.error);
            return;
          }
          setLiked(result.liked);
          setCount(result.count);
        })
      }
      className={cn(
        "inline-flex h-9 items-center gap-1.5 rounded-full border border-line bg-card px-3 text-xs font-medium text-slate transition-colors hover:border-warning/40 hover:text-warning disabled:opacity-60",
        liked && "border-warning/40 bg-warning/15 text-warning",
        className,
      )}
    >
      <Heart className={cn("size-3.5", liked && "fill-current")} />
      <span className="nums">{count}</span>
    </button>
  );
}
