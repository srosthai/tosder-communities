"use client";

import {
  ArrowDown,
  ArrowUp,
  Copy,
  MapPin,
  MapPinOff,
  MoreHorizontal,
  MoveRight,
  Navigation,
  Pencil,
  RotateCcw,
  Check,
  Trash2,
} from "lucide-react";
import { ActivityStatusPill } from "@/features/trips/activity-status";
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
import { cn } from "@/lib/utils";
import type { ActivityState } from "./types";
import { costLabel, formatTimeRange } from "./types";
import { StopThumbnail, stopPhotoUrls } from "./stop-thumbnail";

export function ActivityCard({
  activity,
  number,
  mapped,
  coverImageUrl,
  selected,
  directionsHref,
  isFirst,
  isLast,
  moveTargets,
  onSelect,
  onEdit,
  onToggleComplete,
  onMove,
  onDuplicate,
  onMoveToDay,
  onRemove,
}: {
  activity: ActivityState;
  number: number;
  mapped: boolean;
  coverImageUrl: string | null;
  selected: boolean;
  directionsHref: string | null;
  isFirst: boolean;
  isLast: boolean;
  moveTargets: Array<{ id: string; title: string }>;
  onSelect: () => void;
  onEdit: () => void;
  onToggleComplete: () => void;
  onMove: (direction: -1 | 1) => void;
  onDuplicate: () => void;
  onMoveToDay: (dayId: string) => void;
  onRemove: () => void;
}) {
  const photos = stopPhotoUrls(coverImageUrl, activity.galleryUrls);
  const completed = activity.status === "completed";
  const skipped = activity.status === "skipped";
  const onTrip = activity.status === "on_trip";

  return (
    <article
      onClick={onSelect}
      data-selected={selected ? "true" : "false"}
      className={cn(
        "group relative cursor-pointer overflow-hidden rounded-[14px] border bg-card p-3 transition-[border-color,box-shadow,background-color] duration-150 sm:p-3.5",
        "border-border hover:border-foreground/20",
        selected &&
          "border-travel/45 bg-accent/20 ring-2 ring-travel/35 ring-offset-2 ring-offset-background dark:border-lime/50 dark:bg-accent/30 dark:ring-lime/25",
        completed && !selected && "border-success/25 bg-success/[0.035]",
        skipped && !selected && "border-destructive/20 bg-muted/40",
        onTrip && !selected && "border-lime-deep/50 bg-lime/[0.06]",
      )}
    >
      <div className="flex gap-3">
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onSelect();
          }}
          aria-label={`Show stop ${String(number).padStart(2, "0")}, ${activity.title}, on the map`}
          className="relative shrink-0 rounded-[10px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <StopThumbnail
            coverImageUrl={photos[0] ?? null}
            activityType={activity.activityType}
            className="size-20 rounded-xl sm:size-24"
          />
          {photos.length > 1 && (
            <span className="absolute bottom-1 right-1 rounded-full bg-forest/75 px-1.5 py-0.5 text-[0.55rem] font-semibold text-cream">
              {photos.length}
            </span>
          )}
          <span
            aria-hidden
            className={cn(
              "absolute -left-0.5 -top-0.5 flex size-6 items-center justify-center rounded-br-lg rounded-tl-xl text-[0.6rem] font-bold",
              completed
                ? "bg-success text-success-foreground"
                : onTrip
                  ? "bg-lime text-forest"
                  : skipped
                    ? "bg-muted-foreground/70 text-background"
                    : "bg-forest text-cream",
            )}
          >
            {String(number).padStart(2, "0")}
          </span>
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate text-[0.6rem] font-semibold uppercase tracking-[0.09em] text-muted-foreground">
                {formatTimeRange(activity.startTime, activity.endTime)}
                {" "}
                <span aria-hidden className="px-0.5">
                  ·
                </span>{" "}
                {activity.activityType}
              </p>
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  onEdit();
                }}
                className={cn(
                  "mt-0.5 block max-w-full truncate text-left text-sm font-semibold leading-5 text-foreground transition-colors hover:text-travel-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                  skipped && "text-muted-foreground line-through",
                  completed && "text-foreground/80",
                )}
                aria-label={`Edit ${activity.title}`}
              >
                {activity.title || "Untitled stop"}
              </button>
            </div>
            <ActivityStatusPill status={activity.status} className="mt-0.5" />
          </div>

          <p
            className={cn(
              "mt-1 flex items-start gap-1 text-[0.68rem] leading-4 text-muted-foreground",
              skipped && "opacity-70",
            )}
          >
            {mapped ? (
              <MapPin aria-hidden className="mt-0.5 size-3 shrink-0 text-travel-deep" />
            ) : (
              <MapPinOff
                aria-hidden
                className="mt-0.5 size-3 shrink-0 text-muted-foreground/70"
              />
            )}
            <span className="min-w-0 break-words">{activity.location}</span>
          </p>

          <div className="mt-2 flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5">
            <span className="text-[0.7rem] font-semibold text-foreground">
              {costLabel(activity.estimatedCost, activity.costUnknown)}
            </span>

            <div className="flex items-center gap-0.5">
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  onToggleComplete();
                }}
                aria-label={
                  completed
                    ? `Undo completion of ${activity.title}`
                    : `Mark ${activity.title} complete`
                }
                title={completed ? "Undo completion" : "Mark complete"}
                className={cn(
                  "inline-flex h-7 items-center gap-1 rounded-lg border border-transparent px-2 text-[0.66rem] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                  completed
                    ? "text-success hover:bg-success/10"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                {completed ? (
                  <RotateCcw aria-hidden className="size-3.5" />
                ) : (
                  <Check aria-hidden className="size-3.5" />
                )}
                <span className="hidden sm:inline">
                  {completed ? "Undo" : "Complete"}
                </span>
              </button>

              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  onEdit();
                }}
                aria-label={`Edit ${activity.title}`}
                title="Edit stop"
                className="inline-flex size-7 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <Pencil aria-hidden className="size-3.5" />
              </button>

              <DropdownMenu>
                <DropdownMenuTrigger
                  aria-label={`More actions for ${activity.title}`}
                  onClick={(event) => event.stopPropagation()}
                  className="inline-flex size-7 items-center justify-center rounded-lg text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  <MoreHorizontal aria-hidden className="size-3.5" />
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  sideOffset={6}
                  className="min-w-48"
                  onClick={(event) => event.stopPropagation()}
                >
                  <DropdownMenuItem
                    className="gap-2 text-xs"
                    onClick={onEdit}
                  >
                    <Pencil aria-hidden className="size-3.5" />
                    Edit stop
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="gap-2 text-xs"
                    disabled={isFirst}
                    onClick={() => onMove(-1)}
                  >
                    <ArrowUp aria-hidden className="size-3.5" />
                    Move up
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="gap-2 text-xs"
                    disabled={isLast}
                    onClick={() => onMove(1)}
                  >
                    <ArrowDown aria-hidden className="size-3.5" />
                    Move down
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="gap-2 text-xs"
                    onClick={onDuplicate}
                  >
                    <Copy aria-hidden className="size-3.5" />
                    Duplicate stop
                  </DropdownMenuItem>
                  {moveTargets.length > 0 && (
                    <DropdownMenuSub>
                      <DropdownMenuSubTrigger className="gap-2 px-3 py-2.5 text-xs">
                        <MoveRight aria-hidden className="size-3.5" />
                        Move to another day
                      </DropdownMenuSubTrigger>
                      <DropdownMenuSubContent className="min-w-44">
                        {moveTargets.map((target) => (
                          <DropdownMenuItem
                            key={target.id}
                            className="text-xs"
                            onClick={() => onMoveToDay(target.id)}
                          >
                            {target.title}
                          </DropdownMenuItem>
                        ))}
                      </DropdownMenuSubContent>
                    </DropdownMenuSub>
                  )}
                  <DropdownMenuItem
                    className="gap-2 text-xs"
                    disabled={!directionsHref}
                    render={
                      directionsHref ? (
                        <a
                          href={directionsHref}
                          target="_blank"
                          rel="noreferrer"
                        />
                      ) : undefined
                    }
                  >
                    <Navigation aria-hidden className="size-3.5" />
                    {directionsHref
                      ? "Directions in Google Maps"
                      : "Directions unavailable"}
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    variant="destructive"
                    className="gap-2 text-xs"
                    onClick={onRemove}
                  >
                    <Trash2 aria-hidden className="size-3.5" />
                    Remove stop
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
