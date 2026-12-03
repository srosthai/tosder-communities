"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Copy, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export function UseTemplateButton({
  templateId,
  signedIn,
  className,
}: {
  templateId: string;
  signedIn: boolean;
  className?: string;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function useTemplate() {
    if (!signedIn) {
      router.push(`/sign-in?redirect_url=/templates/${templateId}`);
      return;
    }
    setPending(true);
    try {
      const response = await fetch(`/api/templates/${templateId}/use`, {
        method: "POST",
      });
      const data = (await response.json()) as {
        tripId?: string;
        error?: string;
        duplicate?: boolean;
      };
      if (response.status === 401) {
        router.push(`/sign-in?redirect_url=/templates/${templateId}`);
        return;
      }
      if (!response.ok || !data.tripId) {
        toast.error(data.error ?? "Could not copy this template.");
        return;
      }
      toast.success(
        data.duplicate
          ? "Opening the trip you already copied this month."
          : "Template copied to My Trips.",
      );
      window.dispatchEvent(new Event("tosder:trips-changed"));
      router.push(`/my-trips/${data.tripId}`);
    } catch {
      toast.error("Could not copy this template. Check your connection.");
    } finally {
      setPending(false);
    }
  }

  return (
    <button
      type="button"
      onClick={useTemplate}
      disabled={pending}
      className={cn(
        "inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-orange px-4 text-sm font-bold text-forest transition-colors hover:bg-[#e27b16] disabled:opacity-65",
        className,
      )}
    >
      {pending ? (
        <Loader2 className="size-4 animate-spin" />
      ) : (
        <Copy className="size-4" />
      )}
      {pending ? "Copying route…" : "Use this template"}
    </button>
  );
}
