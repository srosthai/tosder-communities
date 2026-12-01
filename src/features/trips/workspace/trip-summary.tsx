"use client";

import type { ReactNode } from "react";
import {
  CalendarDays,
  Compass,
  Loader2,
  Lock,
  MapPin,
  Save,
  Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { TripProgressSummary } from "@/features/trips/activity-status";
import { formatCurrency, pluralize } from "@/lib/utils";
import type {
  CostSummary,
  DayProgress,
  WorkspaceSourceTemplate,
  WorkspaceStop,
} from "./types";
import { formatTripDateRange, primaryDestination, primaryProvince } from "./types";
import { SaveStatus, type SavePhase } from "./save-status";

function SummaryRow({
  icon: Icon,
  label,
  children,
}: {
  icon: typeof MapPin;
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex items-start gap-2.5 py-2.5">
      <Icon aria-hidden className="mt-0.5 size-3.5 shrink-0 text-travel-deep" />
      <div className="min-w-0 flex-1">
        <p className="text-[0.62rem] font-medium uppercase tracking-[0.08em] text-muted-foreground">
          {label}
        </p>
        <div className="mt-0.5 text-xs font-semibold leading-5 text-foreground">
          {children}
        </div>
      </div>
    </div>
  );
}

export function TripSummary({
  dayCount,
  activityCount,
  progress,
  costs,
  startDate,
  sourceTemplate,
  stops,
  dirty,
  phase,
  saveError,
  onSave,
}: {
  dayCount: number;
  activityCount: number;
  progress: DayProgress;
  costs: CostSummary;
  startDate: string | null;
  sourceTemplate: WorkspaceSourceTemplate | null;
  stops: WorkspaceStop[];
  dirty: boolean;
  phase: SavePhase;
  saveError: string;
  onSave: () => void;
}) {
  const topDestination = primaryDestination(stops);
  const province = primaryProvince(stops, sourceTemplate);

  return (
    <aside
      aria-label="Trip summary"
      className="rounded-2xl border border-border bg-card p-4 sm:p-5"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-heading text-sm font-semibold text-foreground">
          Trip summary
        </h2>
        <span className="inline-flex items-center gap-1 rounded-full border border-border bg-muted px-2 py-0.5 text-[0.56rem] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
          <Lock aria-hidden className="size-2.5" />
          Private
        </span>
      </div>

      <div className="mt-2 divide-y divide-border">
        <SummaryRow icon={CalendarDays} label="Dates">
          {formatTripDateRange(startDate, dayCount)}
        </SummaryRow>
        <SummaryRow icon={Compass} label="Duration">
          {pluralize(dayCount, "day")} · {pluralize(activityCount, "stop")}
        </SummaryRow>
        <SummaryRow icon={MapPin} label="Province / base">
          {province}
          {topDestination && (
            <span className="mt-0.5 block text-[0.66rem] font-normal text-muted-foreground">
              Most-linked destination: {topDestination.name}
            </span>
          )}
        </SummaryRow>
        <SummaryRow icon={Wallet} label="Estimated activity costs">
          <span className="nums">{formatCurrency(costs.total)}</span>
          <span className="mt-0.5 block text-[0.66rem] font-normal text-muted-foreground">
            {costs.freeCount} free · {costs.knownCount} costed
            {costs.unknownCount > 0
              ? ` · ${costs.unknownCount} without a cost`
              : ""}
          </span>
        </SummaryRow>
      </div>

      <div className="mt-1">
        <TripProgressSummary
          completed={progress.completed}
          total={progress.activeTotal}
          className="bg-muted/40"
        />
        {progress.skipped > 0 && (
          <p className="mt-1.5 text-[0.62rem] leading-4 text-muted-foreground">
            {progress.skipped} skipped{" "}
            {progress.skipped === 1 ? "stop is" : "stops are"} excluded from the
            percentage.
          </p>
        )}
      </div>

      {sourceTemplate && (
        <p className="mt-3 border-t border-border pt-3 text-[0.62rem] leading-4 text-muted-foreground">
          Copied from{" "}
          <span className="font-semibold text-foreground">
            {sourceTemplate.title}
          </span>
          . Your edits are private.
        </p>
      )}

      <div className="mt-4">
        <Button
          type="button"
          variant="lime"
          onClick={onSave}
          disabled={!dirty || phase === "saving"}
          className="h-11 w-full rounded-xl text-sm font-bold text-forest"
        >
          {phase === "saving" ? (
            <Loader2 aria-hidden className="size-4 animate-spin" />
          ) : (
            <Save aria-hidden className="size-4" />
          )}
          Save changes
        </Button>
        <SaveStatus
          dirty={dirty}
          phase={phase}
          className="mt-2 justify-center"
        />
        {saveError && (
          <p
            role="alert"
            className="mt-2 rounded-lg border border-destructive/25 bg-destructive/10 px-2.5 py-2 text-[0.65rem] leading-4 text-destructive"
          >
            {saveError}
          </p>
        )}
        <p className="mt-2 text-center text-[0.58rem] leading-4 text-muted-foreground">
          Saves the whole workspace: dates, stops, statuses, and notes. No
          autosave.
        </p>
      </div>
    </aside>
  );
}
