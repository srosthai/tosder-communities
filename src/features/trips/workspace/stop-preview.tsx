"use client";

import {
  Clock3,
  MapPin,
  MapPinOff,
  Navigation,
  Pencil,
  Wallet,
} from "lucide-react";
import { ActivityStatusPill } from "@/features/trips/activity-status";
import { googleMapsDirectionsUrl } from "@/lib/geo";
import { cn } from "@/lib/utils";
import { StopThumbnail } from "./stop-thumbnail";
import {
  costLabel,
  formatTimeRange,
  type WorkspaceStop,
} from "./types";

function DirectionsLink({
  stop,
  previousStop,
  className,
}: {
  stop: WorkspaceStop;
  previousStop: WorkspaceStop | null;
  className?: string;
}) {
  if (
    !stop.mapped ||
    stop.latitude === null ||
    stop.longitude === null
  ) {
    return (
      <span
        className={cn(
          "inline-flex h-10 items-center gap-2 rounded-lg border border-dashed border-border px-3 text-xs font-medium text-muted-foreground",
          className,
        )}
      >
        <MapPinOff aria-hidden className="size-3.5" />
        Directions need a destination
      </span>
    );
  }

  const origin =
    previousStop &&
    previousStop.latitude !== null &&
    previousStop.longitude !== null
      ? { latitude: previousStop.latitude, longitude: previousStop.longitude }
      : null;

  return (
    <a
      href={googleMapsDirectionsUrl(
        { latitude: stop.latitude, longitude: stop.longitude },
        origin,
      )}
      target="_blank"
      rel="noreferrer"
      className={cn(
        "inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primary px-3.5 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        className,
      )}
    >
      <Navigation aria-hidden className="size-3.5" />
      Get directions
    </a>
  );
}

export function StopMiniCard({
  stop,
  className,
}: {
  stop: WorkspaceStop;
  className?: string;
}) {
  return (
    <div className={cn("flex min-w-0 items-center gap-2.5", className)}>
      <StopThumbnail
        coverImageUrl={stop.coverImageUrl}
        activityType={stop.activityType}
        className="size-11 rounded-lg"
      />
      <div className="min-w-0">
        <p className="text-[0.58rem] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
          Day {stop.dayNumber} · Stop {stop.number}
        </p>
        <p className="truncate text-xs font-semibold text-foreground">
          {stop.title}
        </p>
        <p className="truncate text-[0.65rem] text-muted-foreground">
          {formatTimeRange(stop.startTime, stop.endTime)} ·{" "}
          {costLabel(stop.estimatedCost, stop.costUnknown)}
        </p>
      </div>
    </div>
  );
}

export function StopPreview({
  stop,
  previousStop,
  onEdit,
  className,
}: {
  stop: WorkspaceStop;
  previousStop: WorkspaceStop | null;
  onEdit?: () => void;
  className?: string;
}) {
  return (
    <div className={cn("min-w-0", className)}>
      <div className="flex gap-3">
        <StopThumbnail
          coverImageUrl={stop.coverImageUrl}
          activityType={stop.activityType}
          className="size-20 rounded-xl sm:size-24"
        />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <p className="text-[0.6rem] font-semibold uppercase tracking-[0.11em] text-travel-deep">
              Day {stop.dayNumber} · Stop {stop.number}
            </p>
            <ActivityStatusPill status={stop.status} />
          </div>
          <h3 className="mt-1 text-base font-semibold leading-snug text-foreground">
            {stop.title}
          </h3>
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.68rem] text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <Clock3 aria-hidden className="size-3" />
              {formatTimeRange(stop.startTime, stop.endTime)}
            </span>
            <span className="inline-flex items-center gap-1">
              <Wallet aria-hidden className="size-3" />
              {costLabel(stop.estimatedCost, stop.costUnknown)}
            </span>
          </div>
          <p className="mt-1.5 flex items-start gap-1 text-[0.68rem] leading-4 text-muted-foreground">
            <MapPin aria-hidden className="mt-0.5 size-3 shrink-0" />
            <span className="min-w-0 break-words">{stop.location}</span>
          </p>
        </div>
      </div>

      {stop.description && (
        <p className="mt-3 text-xs leading-5 text-muted-foreground">
          {stop.description}
        </p>
      )}

      {!stop.mapped && (
        <p className="mt-3 flex items-start gap-1.5 rounded-lg border border-dashed border-border bg-muted/40 px-2.5 py-2 text-[0.66rem] leading-4 text-muted-foreground">
          <MapPinOff aria-hidden className="mt-0.5 size-3 shrink-0" />
          <span>
            This stop has no linked destination, so it stays in the itinerary but
            is left off the map rather than guessed.
          </span>
        </p>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <DirectionsLink stop={stop} previousStop={previousStop} />
        {onEdit && (
          <button
            type="button"
            onClick={onEdit}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-xs font-semibold text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <Pencil aria-hidden className="size-3.5" />
            Edit stop
          </button>
        )}
      </div>

      {stop.mapped && previousStop && (
        <p className="mt-2 text-[0.62rem] leading-4 text-muted-foreground">
          Directions start at the previous stop,{" "}
          <span className="font-medium text-foreground">{previousStop.title}</span>
          . Opening hours and travel time are not tracked here.
        </p>
      )}
    </div>
  );
}
