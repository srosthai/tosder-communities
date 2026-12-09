"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Eye, Navigation, Pencil } from "lucide-react";
import { ActivityStatusControl, ActivityStatusPill } from "@/features/trips/activity-status";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet";
import { googleMapsDirectionsUrl } from "@/lib/geo";
import type { ActivityStatus } from "@/lib/types";
import { formatCurrency, pluralize } from "@/lib/utils";
import { StopThumbnail, stopPhotoUrls } from "./stop-thumbnail";
import {
  costLabel,
  formatTimeRange,
  previousMappedStop,
  type WorkspaceStop,
} from "./types";

function directionsFor(stop: WorkspaceStop, dayStops: WorkspaceStop[]) {
  const previous = previousMappedStop(dayStops, stop.id);
  if (!stop.mapped || stop.latitude === null || stop.longitude === null) return null;
  return googleMapsDirectionsUrl(
    { latitude: stop.latitude, longitude: stop.longitude },
    previous && previous.latitude !== null && previous.longitude !== null
      ? { latitude: previous.latitude, longitude: previous.longitude }
      : null,
  );
}

export function TripUseView({
  title,
  days,
  stops,
  onStatus,
  onEdit,
}: {
  title: string;
  days: Array<{ id: string; title: string }>;
  stops: WorkspaceStop[];
  onStatus: (activityId: string, status: ActivityStatus) => void;
  onEdit: () => void;
}) {
  const [openId, setOpenId] = useState<string | null>(null);
  const openStop = stops.find((stop) => stop.id === openId) ?? null;
  const doneCount = stops.filter((stop) => stop.status === "completed").length;
  const groups = days.map((day, index) => ({
    ...day,
    number: index + 1,
    stops: stops.filter((stop) => stop.dayId === day.id),
  }));

  return (
    <section className="px-4 pb-8 pt-4">
      <Link href="/my-trips" className="inline-flex h-10 items-center gap-1.5 text-sm font-semibold text-foreground">
        <ArrowLeft aria-hidden className="size-4" />
        My trips
      </Link>
      <div className="mt-3 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground">Your trip</p>
          <h1 className="mt-1 line-clamp-2 font-heading text-[1.45rem] font-bold tracking-[-0.04em]">{title}</h1>
          <p className="mt-1 text-xs text-muted-foreground">{doneCount} of {stops.length} done</p>
        </div>
        <button type="button" onClick={onEdit} className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full border border-border bg-card px-3 text-xs font-semibold">
          <Pencil aria-hidden className="size-3.5" />
          Edit plan
        </button>
      </div>

      <div className="mt-5 space-y-6">
        {groups.map((day) => (
          <section key={day.id} aria-labelledby={`day-${day.id}`}>
            <div className="flex items-end justify-between gap-3">
              <h2 id={`day-${day.id}`} className="font-heading text-lg font-bold tracking-[-0.03em]">
                Day {day.number}
                {day.title ? <span className="mt-0.5 block text-sm font-medium text-muted-foreground">{day.title}</span> : null}
              </h2>
              <p className="text-xs text-muted-foreground">{pluralize(day.stops.length, "stop")}</p>
            </div>
            {day.stops.length === 0 ? (
              <p className="mt-2 rounded-2xl border border-dashed border-border p-3 text-sm text-muted-foreground">No stops on this day.</p>
            ) : (
              <ol className="mt-2 space-y-2">
                {day.stops.map((stop) => {
                  const photo = stopPhotoUrls(stop.coverImageUrl, stop.galleryUrls)[0] ?? null;
                  const directions = directionsFor(stop, day.stops);
                  return (
                    <li key={stop.id} className="rounded-2xl border border-border bg-card p-3">
                      <div className="flex gap-3">
                        <StopThumbnail coverImageUrl={photo} activityType={stop.activityType} className="size-14" />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="truncate text-[0.62rem] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                              Stop {stop.number} · {formatTimeRange(stop.startTime, stop.endTime)}
                            </p>
                            <ActivityStatusPill status={stop.status} />
                          </div>
                          <h3 className="mt-0.5 line-clamp-2 font-heading text-base font-semibold leading-snug">{stop.title}</h3>
                          <p className="mt-1 truncate text-xs text-muted-foreground">{stop.location} · {costLabel(stop.estimatedCost, stop.costUnknown)}</p>
                        </div>
                      </div>
                      <div className="mt-3 grid grid-cols-2 gap-2">
                        {directions ? (
                          <a href={directions} target="_blank" rel="noreferrer" className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-forest text-sm font-semibold text-cream">
                            <Navigation aria-hidden className="size-4" />
                            Directions
                          </a>
                        ) : (
                          <span className="inline-flex h-10 items-center justify-center rounded-xl bg-muted text-xs text-muted-foreground">No map point</span>
                        )}
                        <button type="button" onClick={() => setOpenId(stop.id)} className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-border text-sm font-semibold">
                          <Eye aria-hidden className="size-4" />
                          View
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}
          </section>
        ))}
      </div>

      <Sheet open={Boolean(openStop)} onOpenChange={(open) => { if (!open) setOpenId(null); }}>
        <SheetContent side="bottom" showCloseButton={false} className="max-h-[88vh] gap-0 overflow-hidden rounded-t-[1.6rem] border-0 bg-background p-0 pb-[env(safe-area-inset-bottom)]">
          <SheetTitle className="sr-only">{openStop?.title ?? "Stop"}</SheetTitle>
          <SheetDescription className="sr-only">Stop details, gallery, directions, and status.</SheetDescription>
          {openStop && <StopDetail stop={openStop} dayStops={stops.filter((item) => item.dayId === openStop.dayId)} onStatus={onStatus} onClose={() => setOpenId(null)} />}
        </SheetContent>
      </Sheet>
    </section>
  );
}

function StopDetail({
  stop,
  dayStops,
  onStatus,
  onClose,
}: {
  stop: WorkspaceStop;
  dayStops: WorkspaceStop[];
  onStatus: (activityId: string, status: ActivityStatus) => void;
  onClose: () => void;
}) {
  const photos = stopPhotoUrls(stop.coverImageUrl, stop.galleryUrls);
  const directions = directionsFor(stop, dayStops);

  return (
    <div className="overflow-y-auto px-4 pb-6 pt-3">
      <div aria-hidden className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-border" />
      <div className="mb-3 flex items-center justify-between">
        <p className="text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
          Day {stop.dayNumber} · Stop {stop.number}
        </p>
        <button type="button" onClick={onClose} className="grid size-9 place-items-center rounded-full border border-border" aria-label="Close stop">
          <span aria-hidden className="text-lg leading-none">×</span>
        </button>
      </div>
      <h2 className="font-heading text-xl font-bold leading-snug tracking-[-0.03em]">{stop.title}</h2>
      <p className="mt-1 text-sm text-muted-foreground">{formatTimeRange(stop.startTime, stop.endTime)} · {stop.location}</p>
      <p className="mt-1 text-sm text-muted-foreground">{costLabel(stop.estimatedCost, stop.costUnknown)} · estimate only</p>

      {photos.length > 0 ? (
        <div className="no-scrollbar -mx-4 mt-4 flex gap-2 overflow-x-auto px-4">
          {photos.map((src, index) => (
            <div key={src} className="relative h-44 w-[78%] shrink-0 overflow-hidden rounded-2xl bg-muted">
              <Image src={src} alt="" fill sizes="280px" unoptimized={src.startsWith("/api/media/")} className="object-cover object-center" />
              <span className="absolute bottom-2 right-2 rounded-full bg-forest/75 px-2 py-0.5 text-[0.62rem] font-semibold text-cream">{index + 1}/{photos.length}</span>
            </div>
          ))}
        </div>
      ) : (
        <p className="mt-4 rounded-xl bg-muted px-3 py-2 text-sm text-muted-foreground">No photos for this stop.</p>
      )}

      {stop.description ? <p className="mt-4 text-sm leading-6 text-foreground">{stop.description}</p> : null}

      {directions ? (
        <a href={directions} target="_blank" rel="noreferrer" className="mt-4 inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-forest text-sm font-semibold text-cream">
          <Navigation aria-hidden className="size-4" />
          Directions
        </a>
      ) : null}

      <div className="mt-4">
        <p className="mb-2 text-xs font-semibold text-muted-foreground">Status</p>
        <ActivityStatusControl value={stop.status} activityLabel={stop.title} onChange={(status) => onStatus(stop.id, status)} />
      </div>
      <p className="mt-4 text-center text-[0.68rem] text-muted-foreground">{formatCurrency(stop.costUnknown ? 0 : stop.estimatedCost)} is an estimate, not a booking.</p>
    </div>
  );
}
