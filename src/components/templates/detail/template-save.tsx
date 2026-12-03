"use client";

import {
  createContext,
  useContext,
  useState,
  useTransition,
  type ReactNode,
} from "react";
import { Bookmark, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { toggleSaveAction } from "@/features/engagement/actions";
import { cn } from "@/lib/utils";

type TemplateSaveState = {
  saved: boolean;
  pending: boolean;
  toggle: () => void;
};

const TemplateSaveContext = createContext<TemplateSaveState | null>(null);

/**
 * One save state for every save affordance on the page (hero, creator bar,
 * route pass, mobile bar). The server action itself is unchanged.
 */
export function TemplateSaveProvider({
  templateId,
  initialSaved,
  children,
}: {
  templateId: string;
  initialSaved: boolean;
  children: ReactNode;
}) {
  const [saved, setSaved] = useState(initialSaved);
  const [pending, startTransition] = useTransition();

  function toggle() {
    startTransition(async () => {
      try {
        const result = await toggleSaveAction(templateId);
        if ("error" in result) {
          toast.error(result.error);
          return;
        }
        setSaved(result.saved);
        window.dispatchEvent(new Event("tosder:saved-templates-changed"));
        toast.success(result.saved ? "Saved to My Trips." : "Removed from saved.");
      } catch {
        toast.error("Could not update your saved templates.");
      }
    });
  }

  return (
    <TemplateSaveContext.Provider value={{ saved, pending, toggle }}>
      {children}
    </TemplateSaveContext.Provider>
  );
}

export function useTemplateSave() {
  const value = useContext(TemplateSaveContext);
  if (!value) {
    throw new Error("useTemplateSave must be used inside TemplateSaveProvider");
  }
  return value;
}

export function DetailSaveButton({
  label = true,
  className,
  ariaLabel,
}: {
  label?: boolean;
  className?: string;
  ariaLabel?: string;
}) {
  const { saved, pending, toggle } = useTemplateSave();

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={pending}
      aria-label={
        ariaLabel ?? (saved ? "Remove from saved templates" : "Save template")
      }
      aria-pressed={saved}
      className={cn(
        "inline-flex h-11 items-center justify-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors duration-200 disabled:opacity-60",
        saved
          ? "border-primary/25 bg-primary text-primary-foreground hover:bg-primary/90"
          : "border-border bg-card text-foreground hover:border-foreground/35 hover:bg-muted",
        className,
      )}
    >
      {pending ? (
        <Loader2 aria-hidden className="size-4 animate-spin" />
      ) : (
        <Bookmark
          aria-hidden
          className={cn("size-4", saved && "fill-current")}
        />
      )}
      {label && <span>{saved ? "Saved" : "Save"}</span>}
    </button>
  );
}
