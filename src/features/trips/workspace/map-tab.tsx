"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  CheckCircle2,
  CircleDashed,
  MapPinOff,
  Navigation2,
  Pencil,
  Route,
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet";
import { ActivityStatusPill } from "@/features/trips/activity-status";
import { cn, pluralize } from "@/lib/utils";
import { DayStrip } from "./day-strip";
import { StopMiniCard, StopPreview } from "./stop-preview";
import { StopThumbnail, stopPhotoUrls } from "./stop-thumbnail";
import { WorkspaceMap } from "./workspace-map";
import {
  buildStops,
  costLabel,
  formatTimeRange,
  previousMappedStop,
  type DayState,
  type WorkspaceDestination,
} from "./types";

export function MapTab({
  days,
  destinations,
  selectedActivityId,
  onSelectActivity,
  onEditActivity,
  onOpenItinerary,
  startDate,
}: {
  days: DayState[];
  destinations: WorkspaceDestination[];
  selectedActivityId: string | null;
  onSelectActivity: (id: string) => void;
  onEditActivity: (id: string) => void;
  onOpenItinerary: () => void;
  startDate: string | null;
}) {
  const allStops = useMemo(
    () => buildStops(days, destinations),
    [days, destinations],
  );
  const [filter, setFilter] = useState<string>("all");
  const [sheetOpen, setSheetOpen] = useState(false);
  const carouselRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const carouselContainerRef = useRef<HTMLDivElement>(null);

  const filteredStops = useMemo(
    () =>
      filter === "all"
        ? allStops
        : allStops.filter((stop) => stop.dayId === filter),
    [allStops, filter],
  );
  const mappedStops = filteredStops.filter((stop) => stop.mapped);
  const unmappedStops = filteredStops.filter((stop) => !stop.mapped);

  const selectedStop =
    filteredStops.find((stop) => stop.id === selectedActivityId) ??
    filteredStops[0] ??
    null;
  const activeSelectedId = selectedStop?.id ?? null;
  const previousStop = selectedStop
    ? previousMappedStop(filteredStops, selectedStop.id)
    : null;

  const points = useMemo(
    () =>
      filteredStops.flatMap((stop, index) =>
        stop.mapped && stop.latitude !== null && stop.longitude !== null
          ? [
              {
                id: stop.id,
                number: index + 1,
                title: stop.title,
                latitude: stop.latitude,
                longitude: stop.longitude,
                status: stop.status,
              },
            ]
          : [],
      ),
    [filteredStops],
  );

  const filterLabel =
    filter === "all"
      ? "All days"
      : `Day ${filteredStops[0]?.dayNumber ?? 1}`;

  useEffect(() => {
    if (!activeSelectedId) return;
    const container = carouselContainerRef.current;
    const element = carouselRefs.current[activeSelectedId];
    if (!container || !element) return;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const containerRect = container.getBoundingClientRect();
    const elementRect = element.getBoundingClientRect();
    const target =
      container.scrollLeft +
      (elementRect.left - containerRect.left) -
      (container.clientWidth - elementRect.width) / 2;
    container.scrollTo({
      left: Math.max(0, target),
      behavior: reduced ? "auto" : "smooth",
    });
  }, [activeSelectedId]);

  function changeFilter(next: string) {
    setFilter(next);
    const nextStops =
      next === "all"
        ? allStops
        : allStops.filter((stop) => stop.dayId === next);
    if (
      selectedActivityId &&
      nextStops.some((stop) => stop.id === selectedActivityId)
    ) {
      return;
    }
    const first = nextStops[0];
    if (first) onSelectActivity(first.id);
  }

  return (
    <section aria-label="Trip map" className="min-w-0">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="font-heading text-lg font-semibold text-foreground">
            The route on a map
          </h2>
          <p className="mt-1 max-w-xl text-xs leading-5 text-muted-foreground">
            Every stop with a linked destination is plotted in route order.
            Completed stops are green, the current stop is lime, and skipped
            stops stay visible but muted.
          </p>
        </div>
        <p className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-1 text-[0.62rem] font-semibold text-muted-foreground">
          <Route aria-hidden className="size-3 text-travel-deep" />
          Straight-line preview only
        </p>
      </div>

      <div className="mt-4">
        <DayStrip
          days={days}
          value={filter}
          onChange={changeFilter}
          startDate={startDate}
          includeAll
          totalStops={allStops.length}
        />
      </div>

      <div className="mt-3 grid gap-3 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="relative h-[52vh] min-h-[390px] overflow-hidden rounded-2xl border border-border bg-muted xl:h-[560px]">
          {points.length > 0 ? (
            <WorkspaceMap
              points={points}
              selectedId={
                selectedStop?.mapped ? selectedStop.id : null
              }
              onSelect={onSelectActivity}
              mode="full"
              ariaLabel={`${filterLabel} map with ${points.length} plotted stops`}
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-2 px-6 text-center">
              <span className="flex size-12 items-center justify-center rounded-full bg-card text-muted-foreground">
                <MapPinOff aria-hidden className="size-5" />
              </span>
              <p className="text-sm font-semibold text-foreground">
                No mapped stops in this view
              </p>
              <p className="max-w-sm text-[0.7rem] leading-5 text-muted-foreground">
                {filteredStops.length > 0
                  ? "These stops have text locations only. Link a published destination to place a real marker; TosDer does not guess coordinates."
                  : "Add a stop to this day to see it on the map."}
              </p>
              <button
                type="button"
                onClick={onOpenItinerary}
                className="mt-1 inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-xs font-semibold text-foreground transition-colors hover:bg-muted"
              >
                <Pencil aria-hidden className="size-3.5" />
                Edit itinerary
              </button>
            </div>
          )}

          {selectedStop && (
            <div className="absolute inset-x-3 bottom-3 z-10 flex items-center gap-2 rounded-2xl border border-border bg-card/95 p-2.5 pl-3 shadow-float backdrop-blur xl:hidden">
              <StopMiniCard stop={selectedStop} className="min-w-0 flex-1" />
              <ActivityStatusPill
                status={selectedStop.status}
                className="hidden shrink-0 sm:inline-flex"
              />
              <button
                type="button"
                onClick={() => setSheetOpen(true)}
                className="inline-flex h-9 shrink-0 items-center rounded-lg bg-primary px-3 text-[0.66rem] font-semibold text-primary-foreground transition-colors hover:bg-primary/85"
              >
                Details
              </button>
            </div>
          )}

          {points.length > 0 && (
            <p className="pointer-events-none absolute right-14 top-3 z-10 hidden rounded-full bg-card/88 px-2.5 py-1 text-[0.58rem] text-muted-foreground backdrop-blur sm:block">
              Markers follow mapped stops only
            </p>
          )}
        </div>

        <aside className="hidden min-w-0 xl:flex xl:flex-col xl:gap-3">
          <div className="rounded-2xl border border-border bg-card p-4">
            <p className="text-[0.6rem] font-semibold uppercase tracking-[0.11em] text-travel-deep">
              On this map
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <div className="rounded-xl bg-muted/50 px-3 py-2.5">
                <p className="text-[0.58rem] uppercase tracking-[0.08em] text-muted-foreground">
                  Plotted
                </p>
                <p className="nums mt-0.5 text-lg font-bold text-foreground">
                  {mappedStops.length}
                </p>
              </div>
              <div className="rounded-xl bg-muted/50 px-3 py-2.5">
                <p className="text-[0.58rem] uppercase tracking-[0.08em] text-muted-foreground">
                  Not on map
                </p>
                <p className="nums mt-0.5 text-lg font-bold text-foreground">
                  {unmappedStops.length}
                </p>
              </div>
            </div>
            <div className="mt-3 space-y-1.5 text-[0.68rem] text-muted-foreground">
              <p className="flex items-center gap-1.5">
                <CheckCircle2 aria-hidden className="size-3.5 text-success" />
                {filteredStops.filter((stop) => stop.status === "completed").length}{" "}
                completed
              </p>
              <p className="flex items-center gap-1.5">
                <CircleDashed aria-hidden className="size-3.5 text-lime-deep" />
                {filteredStops.filter((stop) => stop.status === "on_trip").length}{" "}
                on the trip
              </p>
              <p className="flex items-center gap-1.5">
                <Navigation2 aria-hidden className="size-3.5 text-travel-deep" />
                {pluralize(filteredStops.length, "stop")} in this view
              </p>
            </div>
          </div>

          {selectedStop ? (
            <div className="min-h-0 flex-1 overflow-y-auto rounded-2xl border border-border bg-card p-4">
              <StopPreview
                stop={selectedStop}
                previousStop={previousStop}
                onEdit={() => onEditActivity(selectedStop.id)}
              />
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-border bg-card/60 p-4">
              <p className="text-xs font-semibold text-foreground">
                Select a stop
              </p>
              <p className="mt-1 text-[0.68rem] leading-5 text-muted-foreground">
                Choose a marker or a card below to see its details and directions.
              </p>
            </div>
          )}
        </aside>
      </div>

      {unmappedStops.length > 0 && (
        <div className="mt-3 flex items-start gap-2 rounded-xl border border-dashed border-border bg-card/70 px-3 py-2.5">
          <MapPinOff
            aria-hidden
            className="mt-0.5 size-3.5 shrink-0 text-travel-deep"
          />
          <p className="text-[0.66rem] leading-5 text-muted-foreground">
            <span className="font-semibold text-foreground">
              {unmappedStops.length} not on the map:
            </span>{" "}
            {unmappedStops
              .slice(0, 5)
              .map((stop) => stop.title)
              .join(", ")}
            {unmappedStops.length > 5
              ? ` and ${unmappedStops.length - 5} more`
              : ""}
            . Link a destination when editing these stops to plot them honestly.
          </p>
        </div>
      )}

      <div className="mt-5">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h3 className="font-heading text-sm font-semibold text-foreground">
              {filterLabel} · {pluralize(filteredStops.length, "stop")}
            </h3>
            <p className="mt-0.5 text-[0.66rem] text-muted-foreground">
              Scroll sideways and choose a card to sync the map.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenItinerary}
            className="inline-flex h-8 items-center gap-1 rounded-lg border border-border bg-card px-2.5 text-[0.64rem] font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <Pencil aria-hidden className="size-3" />
            Edit stops
          </button>
        </div>

        {filteredStops.length > 0 ? (
          <div
            ref={carouselContainerRef}
            className="no-scrollbar -mx-1 mt-2 flex snap-x snap-mandatory gap-2.5 overflow-x-auto px-1 pb-2"
          >
            {filteredStops.map((stop, index) => {
              const active = stop.id === activeSelectedId;
              return (
                <button
                  key={stop.id}
                  ref={(element) => {
                    carouselRefs.current[stop.id] = element;
                  }}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onSelectActivity(stop.id)}
                  className={cn(
                    "flex w-[16.5rem] shrink-0 snap-start flex-col overflow-hidden rounded-2xl border bg-card text-left transition-[border-color,box-shadow,background-color] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                    active
                      ? "border-travel/45 ring-2 ring-travel/30 dark:border-lime/45 dark:ring-lime/20"
                      : "border-border hover:border-foreground/20",
                    stop.status === "completed" && !active && "bg-success/[0.04]",
                    stop.status === "skipped" && !active && "bg-muted/40",
                  )}
                >
                  <div className="relative">
                    <StopThumbnail
                      coverImageUrl={stopPhotoUrls(stop.coverImageUrl, stop.galleryUrls)[0] ?? null}
                      activityType={stop.activityType}
                      className="h-28 w-full rounded-none border-0"
                    />
                    {stop.galleryUrls.length > 0 && (
                      <span className="absolute bottom-2 right-2 rounded-full bg-forest/75 px-2 py-0.5 text-[0.58rem] font-semibold text-cream">
                        {stopPhotoUrls(stop.coverImageUrl, stop.galleryUrls).length} photos
                      </span>
                    )}
                    <span
                      aria-hidden
                      className={cn(
                        "absolute left-2 top-2 flex size-6 items-center justify-center rounded-full text-[0.62rem] font-bold",
                          stop.status === "completed"
                            ? "bg-success text-success-foreground"
                            : stop.status === "on_trip"
                              ? "bg-lime text-forest"
                              : stop.status === "skipped"
                                ? "bg-muted-foreground text-background"
                                : "bg-forest text-cream",
                        )}
                      >
                        {index + 1}
                      </span>
                  </div>
                  <div className="min-w-0 p-3">
                    <p className="truncate text-[0.55rem] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                      Day {stop.dayNumber} · Stop {stop.number}
                    </p>
                    <p
                      className={cn(
                        "mt-0.5 line-clamp-2 text-xs font-semibold leading-4 text-foreground",
                        stop.status === "skipped" &&
                          "text-muted-foreground line-through",
                      )}
                    >
                      {stop.title}
                    </p>
                    <p className="mt-0.5 truncate text-[0.62rem] text-muted-foreground">
                      {formatTimeRange(stop.startTime, stop.endTime)}
                    </p>
                  </div>
                  <div className="flex items-center justify-between gap-1.5 px-3 pb-3">
                    <span className="text-[0.64rem] font-semibold text-foreground">
                      {costLabel(stop.estimatedCost, stop.costUnknown)}
                    </span>
                    <ActivityStatusPill status={stop.status} />
                  </div>
                  {!stop.mapped && (
                    <p className="mt-1 flex items-center gap-1 text-[0.58rem] text-warning">
                      <MapPinOff aria-hidden className="size-2.5" />
                      Not on map
                    </p>
                  )}
                </button>
              );
            })}
          </div>
        ) : (
          <div className="mt-2 rounded-xl border border-dashed border-border bg-card/60 px-4 py-6 text-center">
            <p className="text-xs font-semibold text-foreground">
              No stops in this view
            </p>
            <p className="mt-1 text-[0.66rem] text-muted-foreground">
              Pick another day or add a stop in the itinerary.
            </p>
          </div>
        )}
      </div>

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent
          side="bottom"
          className="max-h-[86dvh] overflow-y-auto rounded-t-[24px] border-0 bg-card p-0 pb-[calc(1rem+env(safe-area-inset-bottom))]"
        >
          <SheetTitle className="sr-only">
            {selectedStop ? selectedStop.title : "Selected stop"}
          </SheetTitle>
          <SheetDescription className="sr-only">
            Selected stop details and directions.
          </SheetDescription>
          <div className="px-4 pb-2 pt-10">
            {selectedStop && (
              <StopPreview
                stop={selectedStop}
                previousStop={previousStop}
                onEdit={() => {
                  setSheetOpen(false);
                  onEditActivity(selectedStop.id);
                }}
              />
            )}
          </div>
        </SheetContent>
      </Sheet>
    </section>
  );
}
