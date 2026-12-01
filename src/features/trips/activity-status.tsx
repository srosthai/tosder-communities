"use client";

import {
  ACTIVITY_STATUSES,
  ACTIVITY_STATUS_LABELS,
  type ActivityStatus,
} from "@/lib/types";
import { cn } from "@/lib/utils";

type StatusStyles = {
  pill: string;
  pillDot: string;
  selected: string;
  selectedDot: string;
  idleDot: string;
};

const statusStyles: Record<ActivityStatus, StatusStyles> = {
  planned: {
    pill: "border-line bg-mist text-slate",
    pillDot: "bg-slate/60",
    selected: "border-slate/40 bg-slate/10 text-navy",
    selectedDot: "bg-slate",
    idleDot: "bg-slate/40",
  },
  on_trip: {
    pill: "border-lime-deep bg-lime text-forest",
    pillDot: "bg-forest",
    selected: "border-lime-deep bg-lime text-forest",
    selectedDot: "bg-forest",
    idleDot: "bg-lime-deep",
  },
  completed: {
    pill: "border-success/30 bg-success/10 text-travel-deep",
    pillDot: "bg-success",
    selected: "border-success bg-success text-success-foreground",
    selectedDot: "bg-success-foreground",
    idleDot: "bg-success/70",
  },
  skipped: {
    pill: "border-destructive/25 bg-destructive/10 text-coral-ink dark:text-coral",
    pillDot: "bg-destructive",
    selected:
      "border-destructive/40 bg-destructive/10 text-coral-ink dark:text-coral",
    selectedDot: "bg-destructive",
    idleDot: "bg-destructive/60",
  },
};

export function ActivityStatusPill({
  status,
  className,
}: {
  status: ActivityStatus;
  className?: string;
}) {
  const styles = statusStyles[status];
  return (
    <span
      className={cn(
        "inline-flex h-5 shrink-0 items-center gap-1 rounded-full border px-2 text-[0.6rem] font-semibold",
        styles.pill,
        className,
      )}
    >
      <span
        aria-hidden
        className={cn("size-1.5 shrink-0 rounded-full", styles.pillDot)}
      />
      {ACTIVITY_STATUS_LABELS[status]}
    </span>
  );
}

export function ActivityStatusControl({
  value,
  onChange,
  activityLabel,
}: {
  value: ActivityStatus;
  onChange: (status: ActivityStatus) => void;
  activityLabel?: string;
}) {
  return (
    <div
      role="group"
      aria-label={
        activityLabel ? `Status for ${activityLabel}` : "Activity status"
      }
      className="grid grid-cols-2 gap-1.5 sm:grid-cols-4"
    >
      {ACTIVITY_STATUSES.map((status) => {
        const selected = value === status;
        const styles = statusStyles[status];
        return (
          <button
            key={status}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(status)}
            className={cn(
              "inline-flex h-9 min-w-0 items-center justify-center gap-1.5 rounded-lg border px-2 text-[0.68rem] font-semibold transition-colors",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-offset-2 focus-visible:ring-offset-card",
              selected
                ? styles.selected
                : "border-line bg-card text-slate hover:border-travel/30 hover:bg-mist hover:text-navy",
            )}
          >
            <span
              aria-hidden
              className={cn(
                "size-1.5 shrink-0 rounded-full",
                selected ? styles.selectedDot : styles.idleDot,
              )}
            />
            {ACTIVITY_STATUS_LABELS[status]}
          </button>
        );
      })}
    </div>
  );
}

export function TripProgressSummary({
  completed,
  total,
  className,
}: {
  completed: number;
  total: number;
  className?: string;
}) {
  const safeTotal = Math.max(0, total);
  const safeCompleted = Math.min(Math.max(0, completed), safeTotal);
  const percent =
    safeTotal === 0 ? 0 : Math.round((safeCompleted / safeTotal) * 100);

  return (
    <div
      className={cn(
        "rounded-lg border border-line bg-card px-3 py-2.5",
        className,
      )}
      aria-live="polite"
    >
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <p className="text-xs font-semibold text-navy">
          {safeCompleted} of {safeTotal} completed
        </p>
        <p className="nums text-[0.68rem] font-medium text-slate">{percent}%</p>
      </div>
      <div
        role="progressbar"
        aria-label="Trip completion"
        aria-valuemin={0}
        aria-valuemax={safeTotal}
        aria-valuenow={safeCompleted}
        aria-valuetext={`${safeCompleted} of ${safeTotal} activities completed`}
        className="mt-2 h-1.5 overflow-hidden rounded-full bg-line"
      >
        <div
          className="h-full rounded-full bg-success transition-[width] duration-300 ease-out"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
