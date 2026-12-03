"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowUpRight,
  BusFront,
  Clock3,
  MapPin,
  MapPinOff,
  Navigation,
  Route,
  X,
} from "lucide-react";
import type { TemplateCardData, TemplateDetailData } from "@/db/queries";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import {
  formatDistanceKm,
  googleMapsDirectionsUrl,
  routeDistanceKm,
} from "@/lib/geo";
import { cn, formatCurrency, pluralize } from "@/lib/utils";
import { ActivityIcon } from "./activity-icon";
import { ActivityStatusBadge } from "./activity-status-badge";
import { DaySwitcher } from "./day-switcher";
import { RelatedTemplates } from "./related-templates";
import { RouteMap } from "./route-map";
import { RoutePass } from "./route-pass";
import { StickyRail } from "./sticky-rail";
import { formatClockTime, type DetailStop } from "./types";

function StopPreview({
  stop,
  previousMappedStop,
  onClose,
  variant,
}: {
  stop: DetailStop;
  previousMappedStop: DetailStop | null;
  onClose: () => void;
  variant: "card" | "sheet";
}) {
  const directionsUrl =
    stop.mapped && stop.latitude !== null && stop.longitude !== null
      ? googleMapsDirectionsUrl(
          {latitude: stop.latitude, longitude: stop.longitude },
          previousMappedStop &&
            previousMappedStop.latitude !== null &&
            previousMappedStop.longitude !== null
            ? {
                latitude: previousMappedStop.latitude,
                longitude: previousMappedStop.longitude,
              }
            : null,
        )
      : stop.mapUrl || null;

  const horizontal = variant === "card";

  return (
    <div className="relative">
      <div className={cn(horizontal ? "flex gap-3 p-3" : "flex flex-col")}>
        {stop.coverImageUrl ? (
          <div
            className={cn(
              "relative shrink-0 overflow-hidden bg-muted",
              horizontal
                ? "size-[88px] rounded-[12px]"
                : "aspect-[16/9] w-full",
            )}
          >
            <Image
              src={stop.coverImageUrl}
              unoptimized={stop.coverImageUrl.startsWith("/api/media/")}
              alt=""
              fill
              sizes={horizontal ? "88px" : "(max-width: 640px) 100vw, 360px"}
              className="object-cover"
            />
          </div>
        ) : (
          <div
            className={cn(
              "flex shrink-0 items-center justify-center bg-muted text-travel-deep",
              horizontal ? "size-[88px] rounded-[12px]" : "aspect-[16/9] w-full",
            )}
          >
            <ActivityIcon type={stop.activityType} className="size-7" />
          </div>
        )}

        <div className={cn("min-w-0", horizontal ? "flex-1 pr-12" : "p-4")}>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="nums rounded-full bg-forest px-2 py-1 text-[0.56rem] font-bold text-lime">
              Stop {String(stop.number).padStart(2, "0")}
            </span>
            <span className="nums inline-flex items-center gap-1 text-[0.62rem] text-muted-foreground">
              <Clock3 aria-hidden className="size-3" />
              {stop.timeLabel || `${formatClockTime(stop.startTime)} – ${formatClockTime(stop.endTime)}`}
            </span>
            <span className="nums rounded-full bg-lime px-2 py-0.5 text-[0.6rem] font-bold text-forest">
              {stop.estimatedCost > 0 ? formatCurrency(stop.estimatedCost) : "Free"}
            </span>
            {stop.status && <ActivityStatusBadge status={stop.status} />}
          </div>
          <h3 className="mt-1.5 font-heading text-[0.95rem] font-semibold leading-snug tracking-[-0.02em] text-foreground">
            {stop.title}
          </h3>
          <p className="mt-1 flex items-start gap-1 text-[0.68rem] leading-5 text-muted-foreground">
            <MapPin aria-hidden className="mt-0.5 size-3 shrink-0 text-travel-deep" />
            <span>{stop.location}</span>
          </p>
          <p
            className={cn(
              "mt-2 text-[0.72rem] leading-5 text-muted-foreground",
              horizontal ? "line-clamp-2" : "line-clamp-4",
            )}
          >
            {stop.description}
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            {directionsUrl ? (
              <a
                href={directionsUrl}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex h-11 items-center gap-1.5 rounded-full bg-primary px-3.5 text-[0.7rem] font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
              >
                <Navigation aria-hidden className="size-3.5 text-lime" />
                Get directions
              </a>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-border bg-muted px-3 py-2 text-[0.66rem] font-medium text-muted-foreground">
                <MapPinOff aria-hidden className="size-3" />
                Not mapped
              </span>
            )}
            {stop.destinationSlug && (
              <Link
                href={`/destinations/${stop.destinationSlug}`}
                className="inline-flex h-11 items-center gap-1 rounded-full px-2 text-[0.68rem] font-semibold text-travel-deep transition-colors hover:text-foreground"
              >
                About the place
                <ArrowUpRight aria-hidden className="size-3" />
              </Link>
            )}
          </div>
          {directionsUrl && (
            <p className="mt-1.5 text-[0.58rem] leading-4 text-muted-foreground">
              {previousMappedStop
                ? `From ${previousMappedStop.destinationName ?? previousMappedStop.title} · `
                : ""}
              opens Google Maps, not live turn-by-turn.
            </p>
          )}
        </div>
      </div>

      <button
        type="button"
        onClick={onClose}
        aria-label="Close stop preview"
        className="absolute right-2 top-2 flex size-11 items-center justify-center rounded-full bg-card/92 text-foreground shadow-sm backdrop-blur transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
      >
        <X aria-hidden className="size-4" />
      </button>
    </div>
  );
}

export function MapPanel({
  template,
  days,
  stops,
  related,
  signedIn,
  activityCount,
  mappedCount,
  unmappedCount,
  approxDistanceKm,
}: {
  template: TemplateDetailData;
  days: TemplateDetailData["days"];
  stops: DetailStop[];
  related: TemplateCardData[];
  signedIn: boolean;
  activityCount: number;
  mappedCount: number;
  unmappedCount: number;
  approxDistanceKm: number | null;
}) {
  const [dayId, setDayId] = useState(days[0]?.id ?? "");
  const [isMobile, setIsMobile] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const cardRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const day = days.find((item) => item.id === dayId) ?? days[0];
  const dayStops = useMemo(
    () => stops.filter((stop) => stop.dayId === day?.id),
    [stops, day?.id],
  );
  const mappedStops = useMemo(
    () => dayStops.filter((stop) => stop.mapped),
    [dayStops],
  );
  const firstMapped = mappedStops[0] ?? null;
  const [selectedId, setSelectedId] = useState<string | null>(firstMapped?.id ?? null);

  const mappedPoints = useMemo(
    () =>
      mappedStops.map((stop) => ({
        id: stop.id,
        number: stop.number,
        title: stop.title,
        latitude: stop.latitude ?? 0,
        longitude: stop.longitude ?? 0,
      })),
    [mappedStops],
  );

  const dayDistanceKm = useMemo(
    () =>
      routeDistanceKm(
        mappedStops.map((stop) => ({
          latitude: stop.latitude ?? 0,
          longitude: stop.longitude ?? 0,
        })),
      ),
    [mappedStops],
  );

  const selectedStop = dayStops.find((stop) => stop.id === selectedId) ?? null;
  const selectedMappedIndex = selectedStop
    ? mappedStops.findIndex((stop) => stop.id === selectedStop.id)
    : -1;
  const previousMappedStop =
    selectedMappedIndex > 0 ? mappedStops[selectedMappedIndex - 1] : null;

  useEffect(() => {
    const query = window.matchMedia("(max-width: 1023px)");
    const update = () => setIsMobile(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  function scrollCardIntoView(id: string) {
    const node = cardRefs.current[id];
    const container = node?.parentElement;
    if (!node || !container) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const nodeRect = node.getBoundingClientRect();
    const containerRect = container.getBoundingClientRect();
    const target =
      container.scrollLeft +
      (nodeRect.left - containerRect.left) -
      (container.clientWidth - nodeRect.width) / 2;
    container.scrollTo({
      left: Math.max(0, target),
      behavior: reduced ? "auto" : "smooth",
    });
  }

  function selectFromMarker(id: string) {
    setSelectedId(id);
    scrollCardIntoView(id);
    if (isMobile) setSheetOpen(true);
  }

  function selectFromCarousel(id: string) {
    setSelectedId(id);
    scrollCardIntoView(id);
  }

  function chooseDay(nextDayId: string) {
    setDayId(nextDayId);
    setSheetOpen(false);
    const nextMapped = stops.find(
      (stop) => stop.dayId === nextDayId && stop.mapped,
    );
    setSelectedId(nextMapped?.id ?? null);
  }

  if (!day) {
    return (
      <div className="rounded-[20px] border border-border bg-card p-8 text-sm text-muted-foreground">
        This route has no itinerary days yet.
      </div>
    );
  }

  const dayUnmapped = dayStops.filter((stop) => !stop.mapped);

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="inline-flex items-center gap-2 text-[0.6rem] font-bold uppercase tracking-[0.18em] text-travel-deep">
            <span aria-hidden className="size-1.5 rounded-full bg-lime" />
            Map view
          </p>
          <h2
            id="map-heading"
            className="mt-2 font-heading text-[clamp(2rem,3.4vw,3.1rem)] font-semibold leading-[0.98] tracking-[-0.05em] text-foreground"
          >
            The Route Map.
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
            Real coordinates for {mappedCount} of {activityCount} stops.{" "}
            {unmappedCount > 0
              ? `${pluralize(unmappedCount, "stop")} ${unmappedCount === 1 ? "stays" : "stay"} off the map because the template has no destination record for ${unmappedCount === 1 ? "it" : "them"}.`
              : "Every stop on this route has a destination record."}
          </p>
        </div>
        <span className="w-fit shrink-0 rounded-full border border-border bg-card px-3 py-1.5 text-[0.65rem] text-muted-foreground">
          Approx. straight-line connections
        </span>
      </div>

      {days.length > 1 && (
        <DaySwitcher
          days={days}
          stops={stops}
          value={day.id}
          onChange={chooseDay}
          className="mt-6"
        />
      )}

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,1fr)]">
        <div className="min-w-0">
          <div className="relative overflow-hidden rounded-[20px] border border-border bg-muted">
            {mappedPoints.length > 0 ? (
              <>
                <div className="h-[440px] sm:h-[520px] lg:h-[600px]">
                  <RouteMap
                    points={mappedPoints}
                    selectedId={selectedId}
                    onSelect={selectFromMarker}
                    mode="full"
                  />
                </div>

                <div className="pointer-events-none absolute left-3 top-3 z-10 max-w-[calc(100%-4.5rem)] rounded-full border border-border bg-card/92 px-3 py-1.5 text-[0.62rem] font-medium text-foreground shadow-sm backdrop-blur">
                  <span className="nums font-semibold">{mappedPoints.length}</span> of{" "}
                  <span className="nums">{dayStops.length}</span> stops plotted
                  {dayUnmapped.length > 0 && (
                    <span className="text-muted-foreground"> · {dayUnmapped.length} not mapped</span>
                  )}
                </div>

                {selectedStop && (
                  <div
                    aria-live="polite"
                    className="absolute bottom-14 left-3 z-20 hidden w-[350px] max-w-[calc(100%-1.5rem)] overflow-hidden rounded-[16px] border border-border bg-card shadow-[0_24px_50px_-28px_rgba(24,37,29,0.55)] lg:block"
                  >
                    <StopPreview
                      stop={selectedStop}
                      previousMappedStop={previousMappedStop}
                      onClose={() => setSelectedId(null)}
                      variant="card"
                    />
                  </div>
                )}
              </>
            ) : (
              <div className="flex h-[360px] flex-col items-center justify-center gap-2 px-6 text-center">
                <MapPinOff aria-hidden className="size-7 text-travel-deep" />
                <p className="font-heading text-base font-semibold text-foreground">
                  No stops on this day are mapped
                </p>
                <p className="max-w-sm text-xs leading-5 text-muted-foreground">
                  The itinerary is still complete. Add destinations to the
                  activities to plot them here.
                </p>
              </div>
            )}
          </div>

          <div className="mt-4 grid grid-cols-2 gap-px overflow-hidden rounded-[16px] border border-border bg-border sm:grid-cols-4">
            <div className="bg-card p-3.5">
              <p className="flex items-center gap-1.5 text-[0.58rem] font-bold uppercase tracking-[0.1em] text-muted-foreground">
                <Route aria-hidden className="size-3.5 text-travel-deep" />
                Approx. distance
              </p>
              <p className="nums mt-1.5 font-heading text-base font-semibold leading-none text-foreground">
                {dayDistanceKm > 0 ? `~${formatDistanceKm(dayDistanceKm)}` : "—"}
              </p>
              <p className="mt-1 text-[0.58rem] text-muted-foreground">straight line</p>
            </div>
            <div className="bg-card p-3.5">
              <p className="flex items-center gap-1.5 text-[0.58rem] font-bold uppercase tracking-[0.1em] text-muted-foreground">
                <MapPin aria-hidden className="size-3.5 text-travel-deep" />
                Mapped stops
              </p>
              <p className="nums mt-1.5 font-heading text-base font-semibold leading-none text-foreground">
                {mappedPoints.length} of {dayStops.length}
              </p>
              <p className="mt-1 text-[0.58rem] text-muted-foreground">with coordinates</p>
            </div>
            <div className="bg-card p-3.5">
              <p className="flex items-center gap-1.5 text-[0.58rem] font-bold uppercase tracking-[0.1em] text-muted-foreground">
                <MapPinOff aria-hidden className="size-3.5 text-travel-deep" />
                Unmapped
              </p>
              <p className="nums mt-1.5 font-heading text-base font-semibold leading-none text-foreground">
                {dayUnmapped.length}
              </p>
              <p className="mt-1 text-[0.58rem] text-muted-foreground">still in the plan</p>
            </div>
            <div className="bg-card p-3.5">
              <p className="flex items-center gap-1.5 text-[0.58rem] font-bold uppercase tracking-[0.1em] text-muted-foreground">
                <BusFront aria-hidden className="size-3.5 text-travel-deep" />
                Main transport
              </p>
              <p className="mt-1.5 font-heading text-sm font-semibold leading-none text-foreground">
                Not specified
              </p>
              <p className="mt-1 text-[0.58rem] text-muted-foreground">not recorded</p>
            </div>
          </div>

          <p className="mt-2 text-[0.62rem] leading-5 text-muted-foreground">
            Distances are approximate straight-line measurements between plotted
            stops. No routing service is configured, so no road distance or travel
            time is claimed.
          </p>

          {mappedStops.length > 0 && (
            <section aria-labelledby="stops-carousel-heading" className="mt-6">
              <div className="flex items-end justify-between gap-3">
                <h3
                  id="stops-carousel-heading"
                  className="font-heading text-base font-semibold tracking-[-0.03em] text-foreground"
                >
                  Stops on this day
                </h3>
                <p className="text-[0.62rem] text-muted-foreground">
                  Select a stop to focus the map
                </p>
              </div>

              <div className="-mx-1 mt-3 flex snap-x snap-mandatory gap-3 overflow-x-auto px-1 pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {mappedStops.map((stop) => {
                  const selected = stop.id === selectedId;
                  return (
                    <button
                      key={stop.id}
                      ref={(node) => {
                        cardRefs.current[stop.id] = node;
                      }}
                      type="button"
                      onClick={() => selectFromCarousel(stop.id)}
                      aria-pressed={selected}
                      aria-label={`Focus stop ${stop.number}, ${stop.title} on the map`}
                      className={cn(
                        "group flex w-[244px] shrink-0 snap-start gap-2.5 rounded-[16px] border bg-card p-2.5 text-left transition-colors duration-200",
                        selected
                          ? "border-lime bg-accent ring-1 ring-lime/70"
                          : "border-border hover:border-foreground/25",
                      )}
                    >
                      <span className="relative size-14 shrink-0 overflow-hidden rounded-[10px] bg-muted">
                        {stop.coverImageUrl ? (
                          <Image
                            src={stop.coverImageUrl}
                            unoptimized={stop.coverImageUrl.startsWith("/api/media/")}
                            alt=""
                            fill
                            sizes="56px"
                            className="object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
                          />
                        ) : (
                          <span className="flex size-full items-center justify-center text-travel-deep">
                            <ActivityIcon type={stop.activityType} />
                          </span>
                        )}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-1.5">
                          <span className="nums rounded-full bg-forest px-1.5 py-0.5 text-[0.54rem] font-bold text-lime">
                            {String(stop.number).padStart(2, "0")}
                          </span>
                          <span className="truncate text-[0.56rem] font-medium uppercase tracking-[0.08em] text-muted-foreground">
                            {stop.activityType}
                          </span>
                        </span>
                        <span className="mt-1 line-clamp-2 block font-heading text-[0.8rem] font-semibold leading-tight text-foreground">
                          {stop.title}
                        </span>
                        {stop.status && (
                          <ActivityStatusBadge
                            status={stop.status}
                            withIcon={false}
                            className="mt-1.5"
                          />
                        )}
                        <span className="nums mt-1 flex items-center gap-1 text-[0.58rem] text-muted-foreground">
                          <Clock3 aria-hidden className="size-2.5" />
                          {formatClockTime(stop.startTime)}
                          <span aria-hidden>·</span>
                          {stop.estimatedCost > 0
                            ? formatCurrency(stop.estimatedCost)
                            : "Free"}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>

              {dayUnmapped.length > 0 && (
                <div className="mt-1 rounded-[12px] border border-dashed border-border bg-card/70 p-3">
                  <p className="flex items-start gap-2 text-[0.66rem] leading-5 text-muted-foreground">
                    <MapPinOff aria-hidden className="mt-0.5 size-3.5 shrink-0 text-travel-deep" />
                    <span>
                      Not on the map:{" "}
                      <span className="font-medium text-foreground">
                        {dayUnmapped.map((stop) => stop.title).join(", ")}
                      </span>
                      . These stops have no destination coordinates, so they are
                      left off rather than guessed.
                    </span>
                  </p>
                </div>
              )}
            </section>
          )}
        </div>

        <StickyRail className="space-y-5">
          <RoutePass
            template={template}
            signedIn={signedIn}
            activityCount={activityCount}
            mappedCount={mappedCount}
            approxDistanceKm={approxDistanceKm}
          />
          <RelatedTemplates province={template.province} templates={related} />
        </StickyRail>
      </div>

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent
          side="bottom"
          showCloseButton={false}
          className="max-h-[88dvh] overflow-y-auto rounded-t-[24px] border-0 bg-card p-0 pb-[calc(1rem+env(safe-area-inset-bottom))]"
        >
          <SheetTitle className="sr-only">
            {selectedStop ? selectedStop.title : "Stop details"}
          </SheetTitle>
          <SheetDescription className="sr-only">
            Selected stop details, directions, and description.
          </SheetDescription>
          {selectedStop && (
            <StopPreview
              stop={selectedStop}
              previousMappedStop={previousMappedStop}
              onClose={() => setSheetOpen(false)}
              variant="sheet"
            />
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
