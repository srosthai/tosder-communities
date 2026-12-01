"use client";

import Image from "next/image";
import { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  CalendarDays,
  Copy,
  MapPin,
  MapPinOff,
  MoreHorizontal,
  Plus,
  Trash2,
  Wallet,
} from "lucide-react";
import {
  activityIcons,
} from "@/components/templates/detail/activity-icon";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn, formatCurrency, formatTime, pluralize } from "@/lib/utils";
import {
  activityCount,
  budgetComparison,
  costLabel,
  dayCostLabel,
  dayCostSummary,
  summarizeCosts,
  type ActivityState,
  type BuilderState,
  type DestinationOption,
  type StudioIssue,
} from "./types";

type PendingRemoval =
  | { kind: "day"; dayId: string; dayNumber: number; activityCount: number }
  | {
      kind: "activity";
      dayId: string;
      activityId: string;
      dayNumber: number;
      title: string;
    };

export function StepRoute({
  state,
  destinations,
  issues,
  selectedDayId,
  onSelectDay,
  onEditDay,
  onAddDay,
  onDuplicateDay,
  onRemoveDay,
  onMoveDay,
  onAddActivity,
  onEditActivity,
  onDuplicateActivity,
  onRemoveActivity,
  onMoveActivity,
  onMoveActivityToDay,
}: {
  state: BuilderState;
  destinations: DestinationOption[];
  issues: StudioIssue[];
  selectedDayId: string;
  onSelectDay: (dayId: string) => void;
  onEditDay: (dayId: string, patch: { title?: string; description?: string }) => void;
  onAddDay: () => void;
  onDuplicateDay: (dayId: string) => void;
  onRemoveDay: (dayId: string) => void;
  onMoveDay: (index: number, direction: -1 | 1) => void;
  onAddActivity: (dayId: string) => void;
  onEditActivity: (dayId: string, activity: ActivityState) => void;
  onDuplicateActivity: (dayId: string, activity: ActivityState) => void;
  onRemoveActivity: (dayId: string, activityId: string) => void;
  onMoveActivity: (dayId: string, activityId: string, direction: -1 | 1) => void;
  onMoveActivityToDay: (
    fromDayId: string,
    activityId: string,
    toDayId: string,
  ) => void;
}) {
  const [pendingRemoval, setPendingRemoval] = useState<PendingRemoval | null>(
    null,
  );
  const selectedIndex = Math.max(
    0,
    state.days.findIndex((day) => day.id === selectedDayId),
  );
  const selectedDay = state.days[selectedIndex] ?? state.days[0];
  const destinationMap = new Map(
    destinations.map((destination) => [destination.id, destination]),
  );
  const costs = summarizeCosts(state.days);
  const comparison = budgetComparison(costs.total, state.estimatedBudget);

  const errorFor = (path: string) =>
    issues.find((issue) => issue.path === path)?.message;

  function requestRemoveDay(dayId: string) {
    const day = state.days.find((entry) => entry.id === dayId);
    if (!day) return;
    if (state.days.length === 1) return;
    const dayNumber = state.days.findIndex((entry) => entry.id === dayId) + 1;
    if (day.activities.length === 0) {
      onRemoveDay(dayId);
      return;
    }
    setPendingRemoval({
      kind: "day",
      dayId,
      dayNumber,
      activityCount: day.activities.length,
    });
  }

  function requestRemoveActivity(
    dayId: string,
    dayNumber: number,
    activity: ActivityState,
  ) {
    setPendingRemoval({
      kind: "activity",
      dayId,
      activityId: activity.id,
      dayNumber,
      title: activity.title || "this stop",
    });
  }

  function confirmRemoval() {
    if (!pendingRemoval) return;
    if (pendingRemoval.kind === "day") {
      onRemoveDay(pendingRemoval.dayId);
    } else {
      onRemoveActivity(pendingRemoval.dayId, pendingRemoval.activityId);
    }
    setPendingRemoval(null);
  }

  return (
    <div className="space-y-5">
      <header>
        <p className="text-[0.62rem] font-bold uppercase tracking-[0.18em] text-travel-deep">
          Step 2 of 4 · Build your route
        </p>
        <h2 className="mt-2 font-heading text-[clamp(1.8rem,3.2vw,2.6rem)] font-semibold leading-[1.02] tracking-[-0.045em] text-foreground">
          Give the days a rhythm.
        </h2>
        <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
          Build one day at a time. Stops stay collapsed so the route reads like
          a plan, not a form.
        </p>
      </header>

      <div className="rounded-2xl border border-border bg-card p-3 sm:p-4">
        <div className="flex items-center justify-between gap-3">
          <p className="flex items-center gap-2 text-xs font-semibold text-foreground">
            <CalendarDays aria-hidden className="size-4 text-travel-deep" />
            {pluralize(state.days.length, "day")}
          </p>
          <p className="nums text-[0.65rem] text-muted-foreground">
            {pluralize(activityCount(state.days), "stop")}
          </p>
        </div>
        <div
          role="group"
          className="mt-3 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          aria-label="Choose a day"
        >
          {state.days.map((day, index) => {
            const active = day.id === selectedDay?.id;
            return (
              <button
                key={day.id}
                type="button"
                onClick={() => onSelectDay(day.id)}
                aria-pressed={active}
                className={cn(
                  "flex h-14 min-w-[92px] shrink-0 flex-col items-start justify-center rounded-xl border px-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                  active
                    ? "border-lime bg-accent text-accent-foreground"
                    : "border-border bg-background text-foreground hover:bg-muted",
                )}
              >
                <span
                  className={cn(
                    "text-[0.55rem] font-bold uppercase tracking-[0.12em]",
                    active ? "text-travel-deep" : "text-muted-foreground",
                  )}
                >
                  Day
                </span>
                <span className="nums flex w-full items-baseline justify-between gap-2 text-sm font-semibold">
                  {String(index + 1).padStart(2, "0")}
                  <span className="text-[0.58rem] font-normal text-muted-foreground">
                    {day.activities.length} {day.activities.length === 1 ? "stop" : "stops"}
                  </span>
                </span>
              </button>
            );
          })}
          <button
            id="studio-add-day"
            type="button"
            onClick={onAddDay}
            disabled={state.days.length >= 14}
            className="flex h-14 min-w-[92px] shrink-0 items-center justify-center gap-1.5 rounded-xl border border-dashed border-border bg-background px-3 text-xs font-medium text-muted-foreground transition-colors hover:border-travel/40 hover:text-foreground disabled:pointer-events-none disabled:opacity-40"
          >
            <Plus aria-hidden className="size-3.5" />
            Add day
          </button>
        </div>
        {state.days.length >= 14 && (
          <p className="mt-2 text-[0.65rem] text-muted-foreground">
            A template can have up to 14 days.
          </p>
        )}
      </div>

      {selectedDay && (
        <section className="rounded-2xl border border-border bg-card">
          <div className="p-4 sm:p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex min-w-0 items-start gap-3">
                <span className="nums flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary text-sm font-bold text-primary-foreground">
                  {String(selectedIndex + 1).padStart(2, "0")}
                </span>
                <div className="min-w-0">
                  <p className="text-[0.58rem] font-bold uppercase tracking-[0.14em] text-travel-deep">
                    Day {String(selectedIndex + 1).padStart(2, "0")}
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.68rem] text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <Wallet aria-hidden className="size-3" />
                      {dayCostLabel(dayCostSummary(selectedDay))}
                    </span>
                    <span>{pluralize(selectedDay.activities.length, "stop")}</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="size-11 rounded-xl text-muted-foreground"
                  onClick={() => onMoveDay(selectedIndex, -1)}
                  disabled={selectedIndex === 0}
                  aria-label="Move day up"
                  title="Move day up"
                >
                  <ArrowUp aria-hidden className="size-4" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="size-11 rounded-xl text-muted-foreground"
                  onClick={() => onMoveDay(selectedIndex, 1)}
                  disabled={selectedIndex === state.days.length - 1}
                  aria-label="Move day down"
                  title="Move day down"
                >
                  <ArrowDown aria-hidden className="size-4" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="size-11 rounded-xl text-muted-foreground"
                  onClick={() => onDuplicateDay(selectedDay.id)}
                  disabled={state.days.length >= 14}
                  aria-label="Duplicate this day"
                  title="Duplicate day"
                >
                  <Copy aria-hidden className="size-4" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="size-11 rounded-xl text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                  onClick={() => requestRemoveDay(selectedDay.id)}
                  disabled={state.days.length === 1}
                  aria-label="Remove this day"
                  title="Remove day"
                >
                  <Trash2 aria-hidden className="size-4" />
                </Button>
              </div>
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <Label
                  htmlFor={`studio-day-title-${selectedDay.id}`}
                  className="text-xs"
                >
                  Day title
                </Label>
                <Input
                  id={`studio-day-title-${selectedDay.id}`}
                  value={selectedDay.title}
                  onChange={(event) =>
                    onEditDay(selectedDay.id, { title: event.target.value })
                  }
                  placeholder="e.g. Temples before the heat"
                  className="mt-2 h-11 rounded-xl border-input text-sm font-medium"
                  aria-invalid={Boolean(
                    errorFor(`days.${selectedIndex}.title`),
                  )}
                />
                {errorFor(`days.${selectedIndex}.title`) && (
                  <p className="mt-1 text-xs text-destructive">
                    {errorFor(`days.${selectedIndex}.title`)}
                  </p>
                )}
              </div>
              <div>
                <Label
                  htmlFor={`studio-day-description-${selectedDay.id}`}
                  className="text-xs"
                >
                  Day note
                  <span className="text-[0.65rem] font-normal text-muted-foreground">
                    Optional
                  </span>
                </Label>
                <Textarea
                  id={`studio-day-description-${selectedDay.id}`}
                  rows={2}
                  value={selectedDay.description}
                  onChange={(event) =>
                    onEditDay(selectedDay.id, { description: event.target.value })
                  }
                  placeholder="A short note about pace, weather, or what to expect."
                  className="mt-2 min-h-20 rounded-xl border-input text-sm leading-6"
                  aria-invalid={Boolean(
                    errorFor(`days.${selectedIndex}.description`),
                  )}
                />
                {errorFor(`days.${selectedIndex}.description`) && (
                  <p className="mt-1 text-xs text-destructive">
                    {errorFor(`days.${selectedIndex}.description`)}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="border-t border-border p-4 sm:p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-foreground">Stops</h3>
              <p className="text-[0.65rem] text-muted-foreground">
                Click a stop to edit · use the menu to reorder or move it
              </p>
            </div>

            {selectedDay.activities.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border bg-muted/20 px-4 py-8 text-center">
                <p className="font-heading text-base font-semibold text-foreground">
                  This day is empty
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Add the first stop so the day can be published.
                </p>
              </div>
            ) : (
              <ol className="relative space-y-3">
                {selectedDay.activities.map((activity, activityIndex) => {
                  const destination = destinationMap.get(activity.destinationId);
                  const Icon = activityIcons[activity.activityType] ?? MapPin;
                  const last = activityIndex === selectedDay.activities.length - 1;
                  const cost = activity.estimatedCost;

                  return (
                    <li
                      key={activity.id}
                      className="relative pl-10 sm:pl-11"
                    >
                      {!last && (
                        <span
                          aria-hidden
                          className="absolute left-[13px] top-11 -bottom-3 w-px bg-border"
                        />
                      )}
                      <span className="nums absolute left-0 top-4 z-10 flex size-7 items-center justify-center rounded-full border border-border bg-background text-[0.62rem] font-bold text-foreground">
                        {activityIndex + 1}
                      </span>

                      <div className="group relative overflow-hidden rounded-2xl border border-border bg-background transition-colors hover:border-foreground/25">
                        <button
                          type="button"
                          onClick={() => onEditActivity(selectedDay.id, activity)}
                          className="flex w-full items-start gap-3 rounded-2xl p-3 pr-12 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:gap-3.5"
                          aria-label={`Edit stop ${activityIndex + 1}: ${
                            activity.title || "untitled stop"
                          }`}
                        >
                          <span className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-secondary">
                            {destination?.coverImageUrl ? (
                              <Image
                                src={destination.coverImageUrl}
                                alt=""
                                fill
                                sizes="56px"
                                className="object-cover"
                              />
                            ) : (
                              <span className="flex size-full items-center justify-center text-travel-deep">
                                <Icon aria-hidden className="size-5" />
                              </span>
                            )}
                          </span>

                          <span className="min-w-0 flex-1">
                            <span className="flex flex-wrap items-center gap-1.5">
                              <span className="rounded-full bg-muted px-2 py-0.5 text-[0.56rem] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                                {activity.activityType}
                              </span>
                              {destination ? (
                                <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[0.56rem] font-medium text-travel-deep">
                                  <MapPin aria-hidden className="size-2.5" />
                                  {destination.latitude != null &&
                                  destination.longitude != null
                                    ? "Mapped"
                                    : "No coordinates"}
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 rounded-full bg-warning/10 px-2 py-0.5 text-[0.56rem] font-medium text-foreground">
                                  <MapPinOff aria-hidden className="size-2.5" />
                                  No map marker
                                </span>
                              )}
                              {cost === null && (
                                <span className="rounded-full bg-warning/10 px-2 py-0.5 text-[0.56rem] font-medium text-foreground">
                                  Cost not set
                                </span>
                              )}
                            </span>

                            <span className="mt-1 block truncate font-heading text-sm font-semibold tracking-[-0.015em] text-foreground">
                              {activity.title || "Untitled stop"}
                            </span>

                            <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.68rem] text-muted-foreground">
                              <span className="nums inline-flex items-center gap-1">
                                {formatTime(activity.startTime)} –{" "}
                                {formatTime(activity.endTime)}
                              </span>
                              <span className="inline-flex min-w-0 items-center gap-1">
                                <MapPin aria-hidden className="size-3 shrink-0" />
                                <span className="truncate">
                                  {activity.location || "Location not set"}
                                </span>
                              </span>
                              <span
                                className={cn(
                                  "inline-flex items-center gap-1 font-medium",
                                  cost === null
                                    ? "text-warning"
                                    : "text-foreground",
                                )}
                              >
                                <Wallet aria-hidden className="size-3" />
                                {costLabel(cost)}
                              </span>
                            </span>
                          </span>
                        </button>

                        <div className="absolute right-1.5 top-1.5">
                          <DropdownMenu>
                            <DropdownMenuTrigger
                              aria-label={`More options for stop ${
                                activityIndex + 1
                              }`}
                              className="flex size-11 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                            >
                              <MoreHorizontal aria-hidden className="size-4" />
                            </DropdownMenuTrigger>
                            <DropdownMenuContent
                              align="end"
                              sideOffset={6}
                              className="w-60"
                            >
                              <DropdownMenuItem
                                onClick={() =>
                                  onEditActivity(selectedDay.id, activity)
                                }
                              >
                                Edit stop
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() =>
                                  onDuplicateActivity(selectedDay.id, activity)
                                }
                              >
                                Duplicate
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                disabled={activityIndex === 0}
                                onClick={() =>
                                  onMoveActivity(
                                    selectedDay.id,
                                    activity.id,
                                    -1,
                                  )
                                }
                              >
                                Move up
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                disabled={last}
                                onClick={() =>
                                  onMoveActivity(
                                    selectedDay.id,
                                    activity.id,
                                    1,
                                  )
                                }
                              >
                                Move down
                              </DropdownMenuItem>
                              {state.days.length > 1 && (
                                <DropdownMenuSub>
                                  <DropdownMenuSubTrigger>
                                    Move to another day
                                  </DropdownMenuSubTrigger>
                                  <DropdownMenuSubContent className="w-64">
                                    {state.days
                                      .filter((day) => day.id !== selectedDay.id)
                                      .map((day) => (
                                        <DropdownMenuItem
                                          key={day.id}
                                          onClick={() =>
                                            onMoveActivityToDay(
                                              selectedDay.id,
                                              activity.id,
                                              day.id,
                                            )
                                          }
                                        >
                                          Day{" "}
                                          {state.days.findIndex(
                                            (entry) => entry.id === day.id,
                                          ) + 1}{" "}
                                          · {day.title || "Untitled day"}
                                        </DropdownMenuItem>
                                      ))}
                                  </DropdownMenuSubContent>
                                </DropdownMenuSub>
                              )}
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                variant="destructive"
                                onClick={() =>
                                  requestRemoveActivity(
                                    selectedDay.id,
                                    selectedIndex + 1,
                                    activity,
                                  )
                                }
                              >
                                Remove stop
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}

            <button
              id="studio-add-activity"
              type="button"
              onClick={() => onAddActivity(selectedDay.id)}
              disabled={selectedDay.activities.length >= 30}
              className="mt-3 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-background text-sm font-medium text-muted-foreground transition-colors hover:border-travel/40 hover:text-foreground disabled:pointer-events-none disabled:opacity-40"
            >
              <Plus aria-hidden className="size-4" />
              Add activity
            </button>
            {selectedDay.activities.length >= 30 && (
              <p className="mt-2 text-center text-[0.65rem] text-muted-foreground">
                A day can have up to 30 stops.
              </p>
            )}
          </div>
        </section>
      )}

      <section className="rounded-2xl border border-border bg-card p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[0.6rem] font-bold uppercase tracking-[0.16em] text-travel-deep">
              Budget check
            </p>
            <p className="mt-1 font-heading text-2xl font-semibold tracking-[-0.04em] text-foreground">
              {formatCurrency(costs.total)}
              <span className="ml-1 font-sans text-xs font-normal text-muted-foreground">
                calculated from stops
              </span>
            </p>
          </div>
          <div className="rounded-xl border border-border bg-muted/40 px-3 py-2 text-right">
            <p className="text-[0.58rem] uppercase tracking-[0.1em] text-muted-foreground">
              Your estimate
            </p>
            <p className="nums text-sm font-semibold text-foreground">
              {formatCurrency(state.estimatedBudget)}
            </p>
          </div>
        </div>

        <p className="mt-2 text-xs leading-5 text-muted-foreground">
          {costs.unknownCount > 0
            ? `${pluralize(costs.unknownCount, "stop")} ${
                costs.unknownCount === 1 ? "has" : "have"
              } no cost yet, so the comparison is partial.`
            : comparison.text}{" "}
          Only costs entered on stops are counted — transport and accommodation
          aren&apos;t estimated automatically.
        </p>

        <div className="mt-3 flex flex-wrap gap-1.5 text-[0.62rem]">
          <span className="rounded-full bg-muted px-2.5 py-1 text-muted-foreground">
            {pluralize(costs.stopCount, "stop")}
          </span>
          {costs.freeCount > 0 && (
            <span className="rounded-full bg-muted px-2.5 py-1 text-muted-foreground">
              {pluralize(costs.freeCount, "free stop")}
            </span>
          )}
          {costs.unknownCount > 0 && (
            <span className="rounded-full bg-warning/10 px-2.5 py-1 text-foreground">
              {pluralize(costs.unknownCount, "cost")} unset
            </span>
          )}
          <span
            className={cn(
              "rounded-full px-2.5 py-1",
              comparison.tone === "over"
                ? "bg-destructive/10 text-destructive"
                : comparison.tone === "under"
                  ? "bg-success/10 text-success"
                  : "bg-muted text-muted-foreground",
            )}
          >
            {comparison.text}
          </span>
        </div>
      </section>

      <AlertDialog
        open={Boolean(pendingRemoval)}
        onOpenChange={(open) => {
          if (!open) setPendingRemoval(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {pendingRemoval?.kind === "day"
                ? "Remove this day?"
                : "Remove this stop?"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {pendingRemoval?.kind === "day"
                ? `Day ${pendingRemoval.dayNumber} has ${pluralize(
                    pendingRemoval.activityCount,
                    "stop",
                  )}. Removing the day also removes those stops. This can't be undone.`
                : pendingRemoval
                  ? `“${pendingRemoval.title}” will be removed from day ${pendingRemoval.dayNumber}. This can't be undone.`
                  : ""}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="h-11 rounded-lg">Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="h-11 rounded-lg bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={confirmRemoval}
            >
              {pendingRemoval?.kind === "day" ? "Remove day" : "Remove stop"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
