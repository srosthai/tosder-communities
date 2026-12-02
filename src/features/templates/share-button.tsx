"use client";

import { Share2 } from "lucide-react";
import { toast } from "sonner";

export function ShareButton({ title }: { title: string }) {
  async function share() {
    try {
      if (navigator.share) {
        await navigator.share({ title, url: window.location.href });
        return;
      }
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Link copied.");
    } catch {
      toast.error("Could not share the link.");
    }
  }

  return (
    <button
      type="button"
      onClick={share}
      className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line bg-card px-3 text-xs font-medium text-slate transition-colors hover:border-travel/40 hover:text-navy"
    >
      <Share2 className="size-3.5" />
      Share
    </button>
  );
}
