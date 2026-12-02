"use client";

import { useMemo } from "react";
import { ArrowRight, MapPinOff, Route } from "lucide-react";
import { cn } from "@/lib/utils";
import { WorkspaceMap } from "./workspace-map";
import { StopPreview } from "./stop-preview";
import {
  formatDayDate,
  previousMappedStop,
  type DayState,
  type WorkspaceStop,
} from "./types";

export function ItineraryMapPanel({
  day,
  dayIndex,
  stops,
  selectedActivityId,
  onSelectActivity,
  onEditActivity,
  onOpenMap,
  startDate,
}: {
  day: DayState;
  dayIndex: number;
  stops: WorkspaceStop[];
  selectedActivityId: string | null;
  onSelectActivity: (id: string) => void;
  onEditActivity: (id: string) => void;
  onOpenMap: () => void;
  startDate: string | null;
}) {
  const mappedStops = useMemo(
    () => stops.filter((stop) => stop.mapped),
    [stops],
  );
  const unmappedCount = stops.length - mappedStops.length;
  const selectedStop =
    stops.find((stop) => stop.id === selectedActivityId) ??
    mappedStops[0] ??
    stops[0] ??
    null;
  const previousStop = selectedStop
    ? previousMappedStop(stops, selectedStop.id)
    : null;
  const dayDate = formatDayDate(startDate, dayIndex);

  const points = useMemo(
    () =>
      mappedStops.map((stop) => ({
        id: stop.id,
        number: stop.number,
        title: stop.title,
        latitude: stop.latitude as number,
        longitude: stop.longitude as number,
        status: stop.status,
      })),
    [mappedStops],
  );

  return (
    <section
      aria-label={`Map preview for ${day.title}`}
      className="min-w-0 space-y-3"
    >
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-[0.6rem] font-semibold uppercase tracking-[0.11em] text-travel-deep">
            Day map {dayDate ? `· ${dayDate}` : ""}
          </p>
          <h2 className="mt-0.5 font-heading text-sm font-semibold text-foreground">
            {mappedStops.length}{" "}
            {mappedStops.length === 1 ? "stop plotted" : "stops plotted"}
          </h2>
        </div>
        <button
          type="button"
          onClick={onOpenMap}
          className="inline-flex h-8 items-center gap-1 rounded-lg border border-border bg-card px-2.5 text-[0.64rem] font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          Open map
          <ArrowRight aria-hidden className="size-3" />
        </button>
      </div>

      <div className="relative h-[280px] overflow-hidden rounded-2xl border border-border bg-muted sm:h-[320px] lg:h-[300px] xl:h-[330px]">
        {points.length > 0 ? (
          <WorkspaceMap
            points={points}
            selectedId={
              selectedStop?.mapped ? selectedStop.id : null
            }
            onSelect={onSelectActivity}
            mode="compact"
            interactive={false}
            ariaLabel={`Map preview for Day ${dayIndex + 1}: ${day.title}`}
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 px-5 text-center">
            <span className="flex size-11 items-center justify-center rounded-full bg-card text-muted-foreground">
              <MapPinOff aria-hidden className="size-5" />
            </span>
            <p className="text-xs font-semibold text-foreground">
              No mapped stops on this day
            </p>
            <p className="max-w-[16rem] text-[0.66rem] leading-5 text-muted-foreground">
              Link a published destination when editing a stop to place a real
              marker. Text-only locations are never guessed.
            </p>
          </div>
        )}

        {points.length > 0 && (
          <p className="pointer-events-none absolute bottom-2 right-2 z-10 max-w-[11rem] rounded-full bg-card/88 px-2 py-1 text-right text-[0.55rem] leading-3 text-muted-foreground backdrop-blur">
            Approximate straight-line preview · not a road route
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-[0.62rem] leading-4 text-muted-foreground">
        <span className="inline-flex items-center gap-1">
          <Route aria-hidden className="size-3 text-travel-deep" />
          Route order follows your stops.
        </span>
        {unmappedCount > 0 && (
          <span className="text-warning">
            {unmappedCount} {unmappedCount === 1 ? "stop is" : "stops are"} not on
            the map
          </span>
        )}
      </div>

      {selectedStop ? (
        <div
          className={cn(
            "rounded-2xl border border-border bg-card p-4",
            !selectedStop.mapped && "border-dashed",
          )}
        >
          <StopPreview
            stop={selectedStop}
            previousStop={previousStop}
            onEdit={() => onEditActivity(selectedStop.id)}
          />
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-border bg-card/60 p-4">
          <p className="text-xs font-semibold text-foreground">
            Nothing to preview yet
          </p>
          <p className="mt-1 text-[0.68rem] leading-5 text-muted-foreground">
            Add a stop to this day to see its map position, cost, status, and
            directions here.
          </p>
        </div>
      )}
    </section>
  );
}
