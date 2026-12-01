"use client";

import { useMemo } from "react";
import {
  CircleDollarSign,
  ClipboardList,
  Info,
  ReceiptText,
  Sparkles,
  Wallet,
} from "lucide-react";
import { ActivityIcon } from "@/components/templates/detail/activity-icon";
import {
  ACTIVITY_TYPES,
  ACTIVITY_STATUS_LABELS,
  ACTIVITY_STATUSES,
  type ActivityType,
} from "@/lib/types";
import { cn, formatCurrency, pluralize } from "@/lib/utils";
import {
  getCostSummary,
  type DayState,
  type WorkspaceDestination,
} from "./types";
import { buildStops } from "./types";

export function BudgetTab({
  days,
  destinations,
  onOpenItinerary,
}: {
  days: DayState[];
  destinations: WorkspaceDestination[];
  onOpenItinerary: () => void;
}) {
  const costs = useMemo(() => getCostSummary(days), [days]);
  const allActivities = days.flatMap((day) =>
    day.activities.map((activity) => ({ activity, day })),
  );
  const stops = useMemo(
    () => buildStops(days, destinations),
    [days, destinations],
  );
  const completedStops = stops.filter((stop) => stop.status === "completed");

  const byType = useMemo(() => {
    const rows = ACTIVITY_TYPES.map((type) => {
      const activities = allActivities
        .map((item) => item.activity)
        .filter((activity) => activity.activityType === type);
      const total = activities.reduce(
        (sum, activity) =>
          sum + (activity.costUnknown ? 0 : activity.estimatedCost || 0),
        0,
      );
      const free = activities.filter(
        (activity) => !activity.costUnknown && !activity.estimatedCost,
      ).length;
      const unknown = activities.filter((activity) => activity.costUnknown).length;
      return { type, activities, total, free, unknown };
    }).filter((row) => row.activities.length > 0);
    return rows.sort((a, b) => b.total - a.total || b.activities.length - a.activities.length);
  }, [allActivities]);

  const maxTypeTotal = Math.max(1, ...byType.map((row) => row.total));

  const byStatus = useMemo(
    () =>
      ACTIVITY_STATUSES.map((status) => {
        const activities = allActivities
          .map((item) => item.activity)
          .filter((activity) => activity.status === status);
        const total = activities.reduce(
          (sum, activity) =>
            sum + (activity.costUnknown ? 0 : activity.estimatedCost || 0),
          0,
        );
        return { status, count: activities.length, total };
      }),
    [allActivities],
  );

  if (allActivities.length === 0) {
    return (
      <section aria-label="Trip budget" className="rounded-2xl border border-border bg-card p-6 text-center">
        <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-accent text-accent-foreground">
          <Wallet aria-hidden className="size-5" />
        </span>
        <h2 className="mt-3 font-heading text-lg font-semibold text-foreground">
          Know before you go.
        </h2>
        <p className="mx-auto mt-1.5 max-w-md text-xs leading-5 text-muted-foreground">
          There are no stops to estimate yet. Add an activity and give it an
          estimated cost to build a budget from real workspace data.
        </p>
        <button
          type="button"
          onClick={onOpenItinerary}
          className="mt-4 inline-flex h-10 items-center gap-1.5 rounded-xl bg-lime px-4 text-xs font-bold text-forest transition-colors hover:bg-lime-deep"
        >
          Open itinerary
        </button>
      </section>
    );
  }

  return (
    <section aria-label="Trip budget" className="min-w-0 space-y-4">
      <div>
        <p className="text-[0.62rem] font-semibold uppercase tracking-[0.12em] text-travel-deep">
          Budget
        </p>
        <h2 className="mt-1 font-heading text-xl font-semibold text-foreground">
          Know before you go.
        </h2>
        <p className="mt-1 max-w-2xl text-xs leading-5 text-muted-foreground">
          This is a planning estimate built from the costs you entered on each
          stop. It is not a record of money spent.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-border bg-card p-4">
          <p className="flex items-center gap-1.5 text-[0.6rem] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
            <Wallet aria-hidden className="size-3.5 text-travel-deep" />
            Estimated total
          </p>
          <p className="nums mt-2 font-heading text-3xl font-bold leading-none text-foreground">
            {formatCurrency(costs.total)}
          </p>
          <p className="mt-1.5 text-[0.66rem] leading-4 text-muted-foreground">
            {pluralize(costs.knownCount, "costed stop")}
            {costs.freeCount > 0
              ? ` + ${pluralize(costs.freeCount, "free stop")}`
              : ""}
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-4">
          <p className="flex items-center gap-1.5 text-[0.6rem] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
            <CircleDollarSign aria-hidden className="size-3.5 text-success" />
            Completed estimate
          </p>
          <p className="nums mt-2 font-heading text-2xl font-bold leading-none text-foreground">
            {formatCurrency(costs.completedEstimate)}
          </p>
          <p className="mt-1.5 text-[0.66rem] leading-4 text-muted-foreground">
            Estimated cost of {pluralize(completedStops.length, "completed stop")}.
            Not actual spending.
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-4">
          <p className="flex items-center gap-1.5 text-[0.6rem] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
            <Sparkles aria-hidden className="size-3.5 text-success" />
            Free stops
          </p>
          <p className="nums mt-2 font-heading text-2xl font-bold leading-none text-foreground">
            {costs.freeCount}
          </p>
          <p className="mt-1.5 text-[0.66rem] leading-4 text-muted-foreground">
            Stops with an explicit $0 estimate. Free is never assumed for missing
            costs.
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-4">
          <p className="flex items-center gap-1.5 text-[0.6rem] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
            <Info aria-hidden className="size-3.5 text-warning" />
            Not costed
          </p>
          <p className="nums mt-2 font-heading text-2xl font-bold leading-none text-foreground">
            {costs.unknownCount}
          </p>
          <p className="mt-1.5 text-[0.66rem] leading-4 text-muted-foreground">
            {costs.unknownCount > 0
              ? "Stops left without a numeric cost. They stay out of the total."
              : "Every stop has a numeric estimate; free stops are explicit."}
          </p>
        </div>
      </div>

      <div className="grid gap-3 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
        <div className="rounded-2xl border border-border bg-card p-4 sm:p-5">
          <div className="flex items-end justify-between gap-2">
            <div>
              <h3 className="font-heading text-sm font-semibold text-foreground">
                Where the estimate comes from
              </h3>
              <p className="mt-0.5 text-[0.66rem] text-muted-foreground">
                By activity type, using the costs in your itinerary.
              </p>
            </div>
            <span className="rounded-full bg-muted px-2 py-0.5 text-[0.58rem] font-semibold text-muted-foreground">
              {allActivities.length} stops
            </span>
          </div>

          <div className="mt-4 space-y-3">
            {byType.map((row) => (
              <div key={row.type}>
                <div className="flex items-center gap-2">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-travel-deep">
                    <ActivityIcon
                      type={row.type as ActivityType}
                      className="size-4"
                    />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="truncate text-xs font-semibold text-foreground">
                        {row.type}
                      </p>
                      <p className="nums shrink-0 text-xs font-semibold text-foreground">
                        {formatCurrency(row.total)}
                      </p>
                    </div>
                    <div
                      role="presentation"
                      className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-line"
                    >
                      <div
                        className="h-full rounded-full bg-travel"
                        style={{
                          width: `${Math.max(
                            row.total > 0 ? 6 : 0,
                            (row.total / maxTypeTotal) * 100,
                          )}%`,
                        }}
                      />
                    </div>
                    <p className="mt-1 text-[0.6rem] text-muted-foreground">
                      {pluralize(row.activities.length, "stop")}
                      {row.free > 0 ? ` · ${row.free} free` : ""}
                      {row.unknown > 0 ? ` · ${row.unknown} not costed` : ""}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <div className="rounded-2xl border border-border bg-card p-4 sm:p-5">
            <h3 className="font-heading text-sm font-semibold text-foreground">
              By status
            </h3>
            <p className="mt-0.5 text-[0.66rem] text-muted-foreground">
              Progress and estimates, not actuals.
            </p>
            <dl className="mt-3 divide-y divide-border">
              {byStatus.map((row) => (
                <div
                  key={row.status}
                  className="flex items-center justify-between gap-2 py-2"
                >
                  <dt className={cn("text-[0.68rem] font-medium", row.count > 0 ? "text-foreground" : "text-muted-foreground")}>
                    {ACTIVITY_STATUS_LABELS[row.status]}
                  </dt>
                  <dd className="flex items-center gap-2 text-[0.66rem]">
                    <span className="nums rounded bg-muted px-1.5 py-0.5 font-semibold text-muted-foreground">
                      {row.count}
                    </span>
                    <span className="nums w-14 text-right font-semibold text-foreground">
                      {formatCurrency(row.total)}
                    </span>
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="rounded-2xl border border-dashed border-border bg-muted/30 p-4 sm:p-5">
            <span className="flex size-9 items-center justify-center rounded-full bg-card text-muted-foreground">
              <ReceiptText aria-hidden className="size-4" />
            </span>
            <h3 className="mt-2.5 font-heading text-sm font-semibold text-foreground">
              Actual expenses are not tracked yet
            </h3>
            <p className="mt-1 text-[0.68rem] leading-5 text-muted-foreground">
              This workspace stores estimated activity costs only. There is no
              expense table, payment log, or receipt upload, so this area stays
              intentionally empty instead of inventing spending.
            </p>
            <button
              type="button"
              onClick={onOpenItinerary}
              className="mt-3 inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-[0.66rem] font-semibold text-foreground transition-colors hover:bg-muted"
            >
              <ClipboardList aria-hidden className="size-3.5" />
              Review estimated costs
            </button>
          </div>
        </div>
      </div>

      <p className="flex items-start gap-1.5 rounded-xl border border-border bg-card/60 px-3 py-2.5 text-[0.64rem] leading-4 text-muted-foreground">
        <Info aria-hidden className="mt-0.5 size-3 shrink-0 text-travel-deep" />
        <span>
          A $0 estimate is shown as Free. A stop left without a cost is counted
          as “not costed” and is never silently treated as free or added to the
          total. Update a stop in the itinerary to add a real estimate.
        </span>
      </p>
    </section>
  );
}
