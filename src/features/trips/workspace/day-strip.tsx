"use client";

import { CalendarDays } from "lucide-react";
import { cn } from "@/lib/utils";
import type { DayState } from "./types";
import { formatDayChipDate } from "./types";

export function DayStrip({
  days,
  value,
  onChange,
  startDate,
  includeAll = false,
  totalStops,
  className,
}: {
  days: DayState[];
  value: string;
  onChange: (value: string) => void;
  startDate: string | null;
  includeAll?: boolean;
  totalStops?: number;
  className?: string;
}) {
  return (
    <div
      role="group"
      aria-label="Choose a day"
      className={cn(
        "-mx-1 flex snap-x gap-1.5 overflow-x-auto px-1 pb-1",
        className,
      )}
    >
      {includeAll && (
        <button
          type="button"
          aria-pressed={value === "all"}
          onClick={() => onChange("all")}
          className={cn(
            "flex min-w-[7.5rem] max-w-[11rem] shrink-0 snap-start flex-col justify-center rounded-[10px] border px-3 py-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
            value === "all"
              ? "border-forest bg-forest text-cream dark:border-lime dark:bg-lime dark:text-forest"
              : "border-border bg-card text-foreground hover:border-foreground/25 hover:bg-muted",
          )}
        >
          <span className="text-[0.6rem] font-semibold uppercase tracking-[0.12em] opacity-75">
            All days
          </span>
          <span className="mt-0.5 text-xs font-semibold">
            {totalStops ?? 0} {totalStops === 1 ? "stop" : "stops"}
          </span>
        </button>
      )}
      {days.map((day, index) => {
        const date = formatDayChipDate(startDate, index);
        const selected = value === day.id;
        return (
          <button
            key={day.id}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(day.id)}
            className={cn(
              "flex min-w-[7.5rem] max-w-[11rem] shrink-0 snap-start flex-col justify-center rounded-[10px] border px-3 py-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
              selected
                ? "border-forest bg-forest text-cream dark:border-lime dark:bg-lime dark:text-forest"
                : "border-border bg-card text-foreground hover:border-foreground/25 hover:bg-muted",
            )}
          >
            <span className="flex items-center gap-1 text-[0.6rem] font-semibold uppercase tracking-[0.12em] opacity-75">
              Day {index + 1}
              {date && (
                <>
                  <span aria-hidden>·</span>
                  <CalendarDays aria-hidden className="size-2.5" />
                  <span className="truncate">{date}</span>
                </>
              )}
            </span>
            <span className="mt-0.5 line-clamp-2 text-xs font-semibold leading-4">
              {day.title}
            </span>
          </button>
        );
      })}
    </div>
  );
}
