"use client";

import { useMemo } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Copy,
  Map as MapIcon,
  MoreHorizontal,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { googleMapsDirectionsUrl } from "@/lib/geo";
import { pluralize } from "@/lib/utils";
import { DayStrip } from "./day-strip";
import { ActivityCard } from "./activity-card";
import {
  buildStops,
  formatDayDate,
  previousMappedStop,
  type DayState,
  type WorkspaceDestination,
} from "./types";

export function ItineraryTab({
  days,
  selectedDay,
  selectedDayIndex,
  selectedActivityId,
  destinations,
  startDate,
  onSelectDay,
  onSelectActivity,
  onAddActivity,
  onEditActivity,
  onToggleComplete,
  onDuplicate,
  onMoveActivity,
  onMoveActivityToDay,
  onRemoveActivity,
  onAddDay,
  onEditDay,
  onDuplicateDay,
  onMoveDay,
  onRemoveDay,
  onOpenMap,
}: {
  days: DayState[];
  selectedDay: DayState;
  selectedDayIndex: number;
  selectedActivityId: string | null;
  destinations: WorkspaceDestination[];
  startDate: string | null;
  onSelectDay: (dayId: string) => void;
  onSelectActivity: (activityId: string) => void;
  onAddActivity: () => void;
  onEditActivity: (activityId: string) => void;
  onToggleComplete: (activityId: string) => void;
  onDuplicate: (activityId: string) => void;
  onMoveActivity: (activityId: string, direction: -1 | 1) => void;
  onMoveActivityToDay: (activityId: string, dayId: string) => void;
  onRemoveActivity: (activityId: string) => void;
  onAddDay: () => void;
  onEditDay: () => void;
  onDuplicateDay: () => void;
  onMoveDay: (direction: -1 | 1) => void;
  onRemoveDay: () => void;
  onOpenMap: () => void;
}) {
  const dayDate = formatDayDate(startDate, selectedDayIndex);
  const allStops = useMemo(
    () => buildStops(days, destinations),
    [days, destinations],
  );
  const dayStops = useMemo(
    () => allStops.filter((stop) => stop.dayId === selectedDay.id),
    [allStops, selectedDay.id],
  );
  const moveTargets = days
    .filter((day) => day.id !== selectedDay.id)
    .map((day) => ({
      id: day.id,
      title: `Day ${days.findIndex((item) => item.id === day.id) + 1} · ${day.title}`,
    }));

  return (
    <section className="min-w-0" aria-label="Day itinerary">
      <div className="rounded-2xl border border-border bg-card p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="flex flex-wrap items-center gap-x-1.5 text-[0.6rem] font-semibold uppercase tracking-[0.11em] text-travel-deep">
              Day {selectedDayIndex + 1} of {days.length}
              {dayDate && (
                <>
                  <span aria-hidden className="text-border">
                    /
                  </span>
                  <span className="inline-flex items-center gap-1 text-muted-foreground">
                    <CalendarDays aria-hidden className="size-3" />
                    {dayDate}
                  </span>
                </>
              )}
            </p>
            <h2 className="mt-1 text-lg font-semibold leading-tight text-foreground sm:text-xl">
              {selectedDay.title}
            </h2>
            {selectedDay.description && (
              <p className="mt-1 max-w-lg text-[0.72rem] leading-5 text-muted-foreground">
                {selectedDay.description}
              </p>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-0.5">
            <button
              type="button"
              aria-label="Previous day"
              disabled={selectedDayIndex === 0}
              onClick={() => onSelectDay(days[selectedDayIndex - 1]?.id ?? selectedDay.id)}
              className="inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <ChevronLeft aria-hidden className="size-4" />
            </button>
            <button
              type="button"
              aria-label="Next day"
              disabled={selectedDayIndex === days.length - 1}
              onClick={() => onSelectDay(days[selectedDayIndex + 1]?.id ?? selectedDay.id)}
              className="inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <ChevronRight aria-hidden className="size-4" />
            </button>
            <DropdownMenu>
              <DropdownMenuTrigger
                aria-label={`More actions for ${selectedDay.title}`}
                className="inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <MoreHorizontal aria-hidden className="size-4" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="min-w-48">
                <DropdownMenuItem className="gap-2" onClick={onEditDay}>
                  <Pencil aria-hidden className="size-4" />
                  Edit day
                </DropdownMenuItem>
                <DropdownMenuItem className="gap-2" onClick={onDuplicateDay}>
                  <Copy aria-hidden className="size-4" />
                  Duplicate day
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="gap-2"
                  disabled={selectedDayIndex === 0}
                  onClick={() => onMoveDay(-1)}
                >
                  <ArrowUp aria-hidden className="size-4" />
                  Move day up
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="gap-2"
                  disabled={selectedDayIndex === days.length - 1}
                  onClick={() => onMoveDay(1)}
                >
                  <ArrowDown aria-hidden className="size-4" />
                  Move day down
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  variant="destructive"
                  className="gap-2"
                  disabled={days.length === 1}
                  onClick={onRemoveDay}
                >
                  <Trash2 aria-hidden className="size-4" />
                  Remove day
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        <div className="mt-3">
          <DayStrip
            days={days}
            value={selectedDay.id}
            onChange={onSelectDay}
            startDate={startDate}
          />
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
          <p className="text-[0.66rem] font-medium text-muted-foreground">
            {pluralize(selectedDay.activities.length, "stop")} on this day
          </p>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onOpenMap}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 text-[0.68rem] font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground lg:hidden"
            >
              <MapIcon aria-hidden className="size-3.5" />
              Open map
            </button>
            <button
              type="button"
              onClick={onAddActivity}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-lime px-3 text-[0.68rem] font-bold text-forest transition-colors hover:bg-lime-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <Plus aria-hidden className="size-3.5" />
              Add stop
            </button>
          </div>
        </div>

        <div className="mt-3 space-y-2.5">
          {selectedDay.activities.length === 0 && (
            <div className="rounded-xl border border-dashed border-border bg-muted/25 px-4 py-8 text-center">
              <p className="text-sm font-semibold text-foreground">
                No stops on this day yet
              </p>
              <p className="mx-auto mt-1 max-w-xs text-[0.68rem] leading-5 text-muted-foreground">
                Add a stop and link a destination to place it on the map. A day
                needs at least one stop before the trip can be saved.
              </p>
              <button
                type="button"
                onClick={onAddActivity}
                className="mt-3 inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-xs font-semibold text-foreground transition-colors hover:bg-muted"
              >
                <Plus aria-hidden className="size-3.5" />
                Add the first stop
              </button>
            </div>
          )}

          {selectedDay.activities.map((activity, index) => {
            const stop = dayStops.find((item) => item.id === activity.id);
            const previous = stop
              ? previousMappedStop(dayStops, stop.id)
              : null;
            const directionsHref =
              stop?.mapped &&
              stop.latitude !== null &&
              stop.longitude !== null
                ? googleMapsDirectionsUrl(
                    {
                      latitude: stop.latitude,
                      longitude: stop.longitude,
                    },
                    previous &&
                      previous.latitude !== null &&
                      previous.longitude !== null
                      ? {
                          latitude: previous.latitude,
                          longitude: previous.longitude,
                        }
                      : null,
                  )
                : null;

            return (
              <ActivityCard
                key={activity.id}
                activity={activity}
                number={index + 1}
                mapped={Boolean(stop?.mapped)}
                coverImageUrl={stop?.coverImageUrl ?? null}
                selected={selectedActivityId === activity.id}
                directionsHref={directionsHref}
                isFirst={index === 0}
                isLast={index === selectedDay.activities.length - 1}
                moveTargets={moveTargets}
                onSelect={() => onSelectActivity(activity.id)}
                onEdit={() => onEditActivity(activity.id)}
                onToggleComplete={() => onToggleComplete(activity.id)}
                onMove={(direction) => onMoveActivity(activity.id, direction)}
                onDuplicate={() => onDuplicate(activity.id)}
                onMoveToDay={(dayId) => onMoveActivityToDay(activity.id, dayId)}
                onRemove={() => onRemoveActivity(activity.id)}
              />
            );
          })}
        </div>

        {selectedDay.activities.length > 0 && (
          <button
            type="button"
            onClick={onAddActivity}
            className="mt-3 inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-border text-xs font-semibold text-muted-foreground transition-colors hover:border-travel/40 hover:bg-muted/40 hover:text-travel-deep"
          >
            <Plus aria-hidden className="size-3.5" />
            Add another stop
          </button>
        )}
      </div>

      <button
        type="button"
        onClick={onAddDay}
        className="mt-3 inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-2xl border border-dashed border-border bg-card/60 text-xs font-semibold text-muted-foreground transition-colors hover:border-travel/40 hover:bg-card hover:text-travel-deep"
      >
        <Plus aria-hidden className="size-3.5" />
        Add day
      </button>

      <div className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-border bg-card px-3 py-2.5">
        <p className="flex items-center gap-1.5 text-[0.64rem] leading-4 text-muted-foreground">
          <ArrowLeft aria-hidden className="size-3 shrink-0" />
          Changes here are private and never touch the published template.
        </p>
        <button
          type="button"
          onClick={onOpenMap}
          className="hidden shrink-0 items-center gap-1 text-[0.64rem] font-semibold text-travel-deep hover:text-foreground lg:inline-flex"
        >
          Open full map
          <ChevronRight aria-hidden className="size-3" />
        </button>
      </div>
    </section>
  );
}
