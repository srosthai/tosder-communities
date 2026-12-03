"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowUpRight,
  CircleCheck,
  Clock3,
  MapPin,
  MapPinOff,
  MoveRight,
} from "lucide-react";
import type { TemplateCardData, TemplateDetailData } from "@/db/queries";
import { haversineKm, formatDistanceKm } from "@/lib/geo";
import { cn, formatCurrency, pluralize } from "@/lib/utils";
import { ActivityIcon } from "./activity-icon";
import { ActivityStatusBadge } from "./activity-status-badge";
import { DaySwitcher } from "./day-switcher";
import { RelatedTemplates } from "./related-templates";
import { RouteMap } from "./route-map";
import { RoutePass } from "./route-pass";
import { StickyRail } from "./sticky-rail";
import {
  dayBudget,
  formatClockTime,
  itinerarySupportText,
  type DetailStop,
} from "./types";

export function ItineraryPanel({
  template,
  days,
  stops,
  related,
  signedIn,
  activityCount,
  mappedCount,
  approxDistanceKm,
  viewerTrip,
}: {
  template: TemplateDetailData;
  days: TemplateDetailData["days"];
  stops: DetailStop[];
  related: TemplateCardData[];
  signedIn: boolean;
  activityCount: number;
  mappedCount: number;
  approxDistanceKm: number | null;
  viewerTrip?: {
    id: string;
    title: string;
    completed: number;
    total: number;
  } | null;
}) {
  const [dayId, setDayId] = useState(days[0]?.id ?? "");
  const day = days.find((item) => item.id === dayId) ?? days[0];
  const dayStops = useMemo(
    () => stops.filter((stop) => stop.dayId === day?.id),
    [stops, day?.id],
  );
  const firstMapped = dayStops.find((stop) => stop.mapped);
  const [selectedId, setSelectedId] = useState<string | null>(
    firstMapped?.id ?? dayStops[0]?.id ?? null,
  );

  const mappedPoints = useMemo(
    () =>
      dayStops
        .filter((stop) => stop.mapped)
        .map((stop) => ({
          id: stop.id,
          number: stop.number,
          title: stop.title,
          latitude: stop.latitude ?? 0,
          longitude: stop.longitude ?? 0,
        })),
    [dayStops],
  );

  const selectedStop = dayStops.find((stop) => stop.id === selectedId) ?? null;
  const selectedIsMapped = selectedStop?.mapped ?? false;
  const dayUnmappedCount = dayStops.filter((stop) => !stop.mapped).length;

  function chooseDay(nextDayId: string) {
    setDayId(nextDayId);
    const nextStops = stops.filter((stop) => stop.dayId === nextDayId);
    const nextSelected =
      nextStops.find((stop) => stop.mapped) ?? nextStops[0] ?? null;
    setSelectedId(nextSelected?.id ?? null);
  }

  if (!day) {
    return (
      <div className="rounded-[20px] border border-border bg-card p-8 text-sm text-muted-foreground">
        This route has no itinerary days yet.
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="inline-flex items-center gap-2 text-[0.6rem] font-bold uppercase tracking-[0.18em] text-travel-deep">
            <span aria-hidden className="size-1.5 rounded-full bg-lime" />
            Day by day
          </p>
          <h2
            id="itinerary-heading"
            className="mt-2 font-heading text-[clamp(2rem,3.4vw,3.1rem)] font-semibold leading-[0.98] tracking-[-0.05em] text-foreground"
          >
            The Itinerary.
          </h2>
          <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
            {itinerarySupportText({
              durationDays: template.durationDays,
              activityCount,
              province: template.province,
            })}
          </p>
        </div>
        <p className="w-fit shrink-0 rounded-full border border-border bg-card px-3 py-1.5 text-[0.65rem] text-muted-foreground">
          Costs are estimates per person
        </p>
      </div>

      {viewerTrip && (
        <div className="mt-5 flex flex-col gap-3 rounded-[18px] border border-border bg-card px-4 py-3 sm:flex-row sm:items-center sm:gap-4">
          <p className="inline-flex shrink-0 items-center gap-2 text-xs font-semibold text-foreground">
            <CircleCheck className="size-4 text-success" aria-hidden="true" />
            <span className="nums">
              {viewerTrip.completed} of {viewerTrip.total}
            </span>{" "}
            completed
          </p>
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <div
              role="progressbar"
              aria-label="Trip completion"
              aria-valuemin={0}
              aria-valuemax={Math.max(1, viewerTrip.total)}
              aria-valuenow={viewerTrip.completed}
              className="h-1.5 w-full max-w-52 overflow-hidden rounded-full bg-border"
            >
              <div
                className="h-full rounded-full bg-success transition-[width] duration-200 motion-reduce:transition-none"
                style={{
                  width: `${
                    viewerTrip.total > 0
                      ? Math.round(
                          (viewerTrip.completed / viewerTrip.total) * 100,
                        )
                      : 0
                  }%`,
                }}
              />
            </div>
            <Link
              href={`/my-trips/${viewerTrip.id}`}
              className="inline-flex shrink-0 items-center gap-1 text-[0.68rem] font-semibold text-travel-deep underline-offset-4 hover:underline"
            >
              Open my trip
              <ArrowUpRight className="size-3" aria-hidden="true" />
            </Link>
          </div>
        </div>
      )}

      {days.length > 1 && (
        <DaySwitcher
          days={days}
          stops={stops}
          value={day.id}
          onChange={chooseDay}
          className="mt-6"
        />
      )}

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1.45fr)_minmax(0,1fr)] lg:gap-6">
        <section aria-labelledby="itinerary-heading" className="min-w-0">
          <div className="rounded-[20px] border border-border bg-card px-4 py-3.5 sm:px-5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[0.58rem] font-bold uppercase tracking-[0.16em] text-travel-deep">
                  Day {day.dayNumber}
                </p>
                <h3 className="mt-1 font-heading text-lg font-semibold leading-tight tracking-[-0.03em] text-foreground">
                  {day.title}
                </h3>
                {day.description && (
                  <p className="mt-1 text-xs leading-5 text-muted-foreground">
                    {day.description}
                  </p>
                )}
              </div>
              <div className="shrink-0 text-right">
                <p className="nums text-sm font-semibold text-foreground">
                  {dayStops.length} {dayStops.length === 1 ? "stop" : "stops"}
                </p>
                <p className="nums mt-0.5 text-[0.65rem] text-muted-foreground">
                  listed {formatCurrency(dayBudget(dayStops))}
                </p>
              </div>
            </div>
          </div>

          <div className="relative mt-4">
            <span
              aria-hidden
              className="absolute bottom-5 left-4 top-5 w-0.5 rounded-full bg-lime"
            />
            <ol className="space-y-0">
              {dayStops.map((stop, index) => {
                const nextStop = dayStops[index + 1];
                const connected = Boolean(
                  stop.mapped && nextStop?.mapped && nextStop,
                );
              const straightLineKm =
                connected && nextStop
                  ? haversineKm(
                      { latitude: stop.latitude!, longitude: stop.longitude! },
                      {
                        latitude: nextStop.latitude!,
                        longitude: nextStop.longitude!,
                      },
                    )
                  : null;
              const selected = selectedId === stop.id;

              return (
                <li key={stop.id} className="contents">
                  <div
                    className={cn(
                      "relative grid grid-cols-[32px_minmax(0,1fr)] items-start gap-3 sm:gap-4",
                      index === 0 ? "pt-0" : "pt-3",
                    )}
                  >
                    <span
                      className={cn(
                        "relative z-10 mt-4 flex size-8 items-center justify-center rounded-full border-2 border-card font-heading text-[0.68rem] font-bold shadow-[0_0_0_2px_#C5F36B] transition-colors duration-200",
                        selected
                          ? "bg-lime text-forest shadow-[0_0_0_2px_#18251D]"
                          : "bg-forest text-lime",
                      )}
                    >
                      {String(stop.number).padStart(2, "0")}
                    </span>

                    <article
                      className={cn(
                        "group relative min-w-0 rounded-[18px] border bg-card p-3.5 transition-[background-color,border-color,box-shadow] duration-200 sm:p-4",
                        selected
                          ? "border-lime bg-accent ring-1 ring-lime/70"
                          : "border-border hover:border-foreground/25",
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedId(stop.id)}
                        aria-pressed={selected}
                        aria-label={`Select stop ${stop.number}, ${stop.title}, ${formatClockTime(stop.startTime)} to ${formatClockTime(stop.endTime)}${stop.mapped ? "" : ", not shown on the map"}`}
                        className="absolute inset-0 z-20 rounded-[18px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
                      />

                      <div className="flex min-w-0 gap-3">
                        <div className="relative mt-0.5 size-14 shrink-0 overflow-hidden rounded-[12px] bg-muted sm:size-16">
                          {stop.coverImageUrl ? (
                            <Image
                              src={stop.coverImageUrl}
                              unoptimized={stop.coverImageUrl.startsWith("/api/media/")}
                              alt=""
                              fill
                              sizes="64px"
                              className="object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
                            />
                          ) : (
                            <span className="flex size-full items-center justify-center text-travel-deep">
                              <ActivityIcon type={stop.activityType} />
                            </span>
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                              <span className="nums inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-forest px-2 py-1 text-[0.58rem] font-medium text-cream">
                                <Clock3 aria-hidden className="size-2.5 text-lime" />
                                {stop.timeLabel || `${formatClockTime(stop.startTime)} – ${formatClockTime(stop.endTime)}`}
                              </span>
                              <span className="whitespace-nowrap rounded-full border border-border bg-muted px-2 py-1 text-[0.58rem] font-medium text-travel-deep">
                                {stop.activityType}
                              </span>
                              {stop.status && (
                                <ActivityStatusBadge status={stop.status} />
                              )}
                            </div>
                            <div className="flex shrink-0 items-center gap-1.5">
                              <span className="nums rounded-full bg-lime px-2.5 py-1 text-[0.66rem] font-bold text-forest">
                                {stop.estimatedCost > 0
                                  ? formatCurrency(stop.estimatedCost)
                                  : "Free"}
                              </span>
                              <span
                                aria-hidden
                                className="arrow-orb flex size-8 items-center justify-center rounded-full border border-border bg-muted text-foreground transition-colors group-hover:border-foreground group-hover:bg-primary group-hover:text-primary-foreground"
                              >
                                <ArrowUpRight className="size-3.5" />
                              </span>
                            </div>
                          </div>

                          <h4 className="mt-2 font-heading text-[0.98rem] font-semibold leading-snug tracking-[-0.02em] text-foreground sm:text-base">
                            {stop.title}
                          </h4>
                          <p className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[0.7rem] leading-5 text-muted-foreground">
                            <MapPin
                              aria-hidden
                              className="size-3 shrink-0 text-travel-deep"
                            />
                            <span>{stop.location}</span>
                            {!stop.mapped && (
                              <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-dashed border-border bg-card px-2 py-0.5 text-[0.56rem] font-medium text-muted-foreground">
                                <MapPinOff aria-hidden className="size-2.5" />
                                Not mapped
                              </span>
                            )}
                          </p>
                          {stop.description && (
                            <p className="mt-1.5 text-[0.78rem] leading-5 text-muted-foreground">
                              {stop.description}
                            </p>
                          )}
                          {stop.mapUrl && <a className="relative z-30 mt-2 inline-block text-xs font-semibold underline" href={stop.mapUrl} target="_blank" rel="noopener noreferrer">Open map</a>}
                        </div>
                      </div>
                    </article>
                  </div>

                  {connected && straightLineKm !== null && nextStop && (
                    <div className="relative grid grid-cols-[32px_minmax(0,1fr)] gap-3 sm:gap-4">
                      <span className="relative flex justify-center py-1.5">
                        <span
                          aria-hidden
                          className="z-10 mt-0.5 size-2 rounded-full border border-card bg-forest ring-2 ring-lime"
                        />
                      </span>
                      <div className="py-1.5">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card/80 px-2.5 py-1 text-[0.62rem] text-muted-foreground">
                          <MoveRight aria-hidden className="size-3 text-travel-deep" />
                          Travel to next stop · ~{formatDistanceKm(straightLineKm)}{" "}
                          straight line
                        </span>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
            </ol>
          </div>
        </section>

        <div className="min-w-0 self-start lg:sticky lg:top-24">
          <div className="rounded-[20px] border border-border bg-card p-2.5">
            <div className="flex items-center justify-between gap-3 px-1.5 pb-2.5 pt-1">
              <p className="text-[0.6rem] font-bold uppercase tracking-[0.14em] text-travel-deep">
                Route map
              </p>
              <span className="nums rounded-full border border-border bg-muted px-2 py-1 text-[0.58rem] font-medium text-muted-foreground">
                {mappedPoints.length} of {dayStops.length} plotted
              </span>
            </div>

            {mappedPoints.length > 0 ? (
              <div className="h-[340px] overflow-hidden rounded-[15px] bg-muted sm:h-[380px]">
                <RouteMap
                  points={mappedPoints}
                  selectedId={selectedId}
                  onSelect={setSelectedId}
                  mode="compact"
                />
              </div>
            ) : (
              <div className="flex h-[280px] flex-col items-center justify-center gap-2 rounded-[15px] bg-secondary px-6 text-center">
                <MapPinOff aria-hidden className="size-6 text-travel-deep" />
                <p className="font-heading text-sm font-semibold text-foreground">
                  No stops are plotted yet
                </p>
                <p className="max-w-[24ch] text-xs leading-5 text-muted-foreground">
                  This day has no destination coordinates. The itinerary below is
                  still complete.
                </p>
              </div>
            )}

            <p className="px-1.5 pb-1 pt-2.5 text-[0.64rem] leading-5 text-muted-foreground">
              {selectedStop && !selectedIsMapped
                ? "The selected stop is not mapped. Choose a numbered stop to see it highlighted."
                : dayUnmappedCount > 0
                  ? `${pluralize(dayUnmappedCount, "stop")} ${dayUnmappedCount === 1 ? "is" : "are"} not mapped yet. Connections are approximate straight lines, not road routes.`
                  : "All stops are plotted. Connections are approximate straight lines, not road routes."}
            </p>
          </div>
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
    </div>
  );
}
