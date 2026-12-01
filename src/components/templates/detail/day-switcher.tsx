"use client";

import type { TemplateDetailData } from "@/db/queries";
import type { DetailStop } from "./types";
import { dayBudget } from "./types";
import { cn, formatCurrency } from "@/lib/utils";

export function DaySwitcher({
  days,
  stops,
  value,
  onChange,
  className,
}: {
  days: TemplateDetailData["days"];
  stops: DetailStop[];
  value: string;
  onChange: (dayId: string) => void;
  className?: string;
}) {
  return (
    <div
      role="group"
      aria-label="Choose a day"
      className={cn(
        "flex snap-x snap-mandatory gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
        className,
      )}
    >
      {days.map((day) => {
        const dayStops = stops.filter((stop) => stop.dayId === day.id);
        const selected = day.id === value;
        return (
          <button
            key={day.id}
            type="button"
            onClick={() => onChange(day.id)}
            aria-pressed={selected}
            className={cn(
              "min-h-11 min-w-[11.5rem] snap-start rounded-[16px] border px-3.5 py-2.5 text-left transition-colors duration-200",
              selected
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-foreground hover:border-foreground/30 hover:bg-muted",
            )}
          >
            <span
              className={cn(
                "block text-[0.56rem] font-bold uppercase tracking-[0.16em]",
                selected ? "text-primary-foreground/70" : "text-muted-foreground",
              )}
            >
              Day {day.dayNumber}
            </span>
            <span className="mt-0.5 block truncate text-xs font-semibold leading-5">
              {day.title}
            </span>
            <span
              className={cn(
                "nums mt-0.5 block text-[0.62rem]",
                selected ? "text-primary-foreground/60" : "text-muted-foreground",
              )}
            >
              {dayStops.length} {dayStops.length === 1 ? "stop" : "stops"} ·{" "}
              {formatCurrency(dayBudget(dayStops))}
            </span>
          </button>
        );
      })}
    </div>
  );
}
