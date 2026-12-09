"use client";

import { Search } from "lucide-react";
import { cn } from "@/lib/utils";

export function OpenSearchPill({
  className,
  label = "Search places, routes, provinces",
}: {
  className?: string;
  label?: string;
}) {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event("tosder:open-search"))}
      className={cn(
        "flex h-[52px] w-full items-center gap-2.5 rounded-[17px] border border-border bg-card px-3.5 text-left text-[0.8rem] text-muted-foreground shadow-[0_18px_34px_-30px_rgba(24,37,29,0.32)]",
        className,
      )}
    >
      <Search aria-hidden className="size-4 shrink-0 text-foreground" />
      <span className="truncate">{label}</span>
    </button>
  );
}
