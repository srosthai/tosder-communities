"use client";

import Image from "next/image";
import type { ReactNode } from "react";
import {
  Check,
  Circle,
  CircleAlert,
  GripVertical,
  Images,
  Map,
  MapPin,
  MapPinOff,
  Route,
  Sparkles,
  Wallet,
} from "lucide-react";
import { cn, formatCurrency, pluralize } from "@/lib/utils";
import { PosterPreview } from "./poster-preview";
import {
  activityCount,
  budgetComparison,
  buildRecommendations,
  costLabel,
  routeCoverage,
  summarizeCosts,
  type BuilderState,
  type CreatorInfo,
  type DestinationOption,
  type GalleryItem,
  type StudioIssue,
  type StudioStep,
} from "./types";

function SidebarCard({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-[14px] border border-border bg-card p-4",
        className,
      )}
    >
      {children}
    </div>
  );
}

function ReadinessCheck({
  complete,
  label,
}: {
  complete: boolean;
  label: string;
}) {
  return (
    <li className="flex items-start gap-2 text-xs leading-5 text-muted-foreground">
      {complete ? (
        <Check aria-hidden className="mt-0.5 size-3.5 shrink-0 text-success" />
      ) : (
        <Circle aria-hidden className="mt-0.5 size-3.5 shrink-0 text-warning" />
      )}
      <span className={complete ? "text-foreground" : undefined}>{label}</span>
    </li>
  );
}

export function StudioSidebar({
  step,
  state,
  creator,
  destinations,
  gallery,
  blocking,
}: {
  step: StudioStep;
  state: BuilderState;
  creator: CreatorInfo;
  destinations: DestinationOption[];
  gallery: GalleryItem[];
  blocking: StudioIssue[];
}) {
  const costs = summarizeCosts(state.days);
  const comparison = budgetComparison(costs.total, Number(state.estimatedBudget) || 0);
  const coverage = routeCoverage(state.days, destinations);
  const recommendations = buildRecommendations(state, destinations, gallery);
  const ready = blocking.length === 0;
  const previewLabel = "Draft preview";
  const allStops = state.days.flatMap((day, dayIndex) =>
    day.activities.map((activity, activityIndex) => ({
      activity,
      dayIndex,
      activityIndex,
      destination: destinations.find(
        (destination) => destination.id === activity.destinationId,
      ),
    })),
  );
  const previewStops = allStops.slice(0, 8);

  return (
    <aside
      tabIndex={0}
      className="space-y-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring lg:sticky lg:top-24 lg:max-h-[calc(100dvh-8rem)] lg:overflow-y-auto lg:pr-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      aria-label="Studio context"
    >
      <div>
        <div className="mb-2 flex items-center justify-between gap-2">
          <p className="text-[0.62rem] font-bold uppercase tracking-[0.16em] text-muted-foreground">
            Live card preview
          </p>
          <span className="rounded-full border border-border bg-card px-2 py-0.5 text-[0.55rem] font-medium text-muted-foreground">
            {state.status === "published" ? "Published" : "Draft"}
          </span>
        </div>
        <PosterPreview state={state} creator={creator} label={previewLabel} />
      </div>

      {step === 0 && (
        <SidebarCard>
          <p className="flex items-center gap-2 text-xs font-semibold text-foreground">
            <Sparkles aria-hidden className="size-3.5 text-travel-deep" />
            Basics checklist
          </p>
          <ul className="mt-3 space-y-2">
            <ReadinessCheck
              complete={state.title.trim().length >= 6}
              label="A specific title of at least 6 characters."
            />
            <ReadinessCheck
              complete={state.description.trim().length >= 20}
              label="A description of at least 20 characters."
            />
            <ReadinessCheck
              complete={Boolean(state.province)}
              label="A province for discovery."
            />
            <ReadinessCheck
              complete={Boolean(state.coverImageUrl)}
              label="A real cover photo selected."
            />
          </ul>
          <p className="mt-3 border-t border-border pt-3 text-[0.68rem] leading-5 text-muted-foreground">
            {state.status === "published"
              ? "You're editing a published route. Save a draft to take it offline, or publish again to update the public version."
              : "Saving a draft keeps it private. Publishing puts it in Templates for anyone to copy."}
          </p>
        </SidebarCard>
      )}

      {step === 1 && (
        <>
          <SidebarCard>
            <p className="flex items-center gap-2 text-xs font-semibold text-foreground">
              <Wallet aria-hidden className="size-3.5 text-travel-deep" />
              Stop budget
            </p>
            <p className="mt-2 font-heading text-2xl font-semibold tracking-[-0.04em] text-foreground">
              {formatCurrency(costs.total)}
            </p>
            <p className="text-[0.62rem] text-muted-foreground">
              calculated from {pluralize(costs.stopCount, "stop")}
            </p>
            <div className="mt-3 flex items-center justify-between gap-2 rounded-xl bg-muted/50 px-3 py-2">
              <span className="text-[0.62rem] text-muted-foreground">
                Your estimate
              </span>
              <span className="nums text-xs font-semibold text-foreground">
                {formatCurrency(Number(state.estimatedBudget) || 0)}
              </span>
            </div>
            <p
              className={cn(
                "mt-2 text-[0.65rem] leading-5",
                costs.unknownCount > 0
                  ? "text-warning"
                  : comparison.tone === "over"
                    ? "text-destructive"
                    : "text-muted-foreground",
              )}
            >
              {costs.unknownCount > 0
                ? `${pluralize(costs.unknownCount, "stop")} ${
                    costs.unknownCount === 1 ? "has" : "have"
                  } no cost yet. The total excludes them.`
                : comparison.text}{" "}
              Only entered stop costs are counted.
            </p>
          </SidebarCard>

          <SidebarCard>
            <p className="flex items-center gap-2 text-xs font-semibold text-foreground">
              <Map aria-hidden className="size-3.5 text-travel-deep" />
              Map coverage
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <div className="rounded-xl bg-muted/50 px-3 py-2">
                <p className="nums text-lg font-semibold text-foreground">
                  {coverage.mapped}
                </p>
                <p className="text-[0.6rem] text-muted-foreground">
                  with map markers
                </p>
              </div>
              <div className="rounded-xl bg-muted/50 px-3 py-2">
                <p className="nums text-lg font-semibold text-foreground">
                  {coverage.unlinked}
                </p>
                <p className="text-[0.6rem] text-muted-foreground">
                  without a destination
                </p>
              </div>
            </div>
            <p className="mt-2 text-[0.65rem] leading-5 text-muted-foreground">
              Map preview uses linked destinations only. The template model has
              no custom pin coordinates, so stops without a destination cannot be
              placed on the map.
            </p>
            {coverage.linkedWithoutCoordinates > 0 && (
              <p className="mt-1 text-[0.65rem] leading-5 text-warning">
                {pluralize(coverage.linkedWithoutCoordinates, "linked stop")}{" "}
                {coverage.linkedWithoutCoordinates === 1 ? "has" : "have"} no map
                coordinates yet.
              </p>
            )}
          </SidebarCard>

          <SidebarCard>
            <p className="flex items-center gap-2 text-xs font-semibold text-foreground">
              <Route aria-hidden className="size-3.5 text-travel-deep" />
              Route order
            </p>
            {previewStops.length === 0 ? (
              <p className="mt-2 text-xs text-muted-foreground">
                Add a stop to see the route fill in.
              </p>
            ) : (
              <ol className="mt-3 space-y-2">
                {previewStops.map(({ activity, dayIndex, activityIndex, destination }) => (
                  <li
                    key={activity.id}
                    className="flex items-start gap-2 text-[0.68rem]"
                  >
                    <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-muted text-[0.5rem] font-bold text-muted-foreground">
                      {dayIndex + 1}.{activityIndex + 1}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate font-medium text-foreground">
                        {activity.title || "Untitled stop"}
                      </span>
                      <span className="mt-0.5 flex flex-wrap items-center gap-1 text-[0.6rem] text-muted-foreground">
                        <span>Day {dayIndex + 1}</span>
                        <span aria-hidden>·</span>
                        <span>{costLabel(activity.estimatedCost)}</span>
                        {destination &&
                        destination.latitude != null &&
                        destination.longitude != null ? (
                          <MapPin aria-hidden className="size-2.5 text-travel-deep" />
                        ) : (
                          <MapPinOff aria-hidden className="size-2.5 text-warning" />
                        )}
                      </span>
                    </span>
                  </li>
                ))}
              </ol>
            )}
            {allStops.length > previewStops.length && (
              <p className="mt-2 text-[0.62rem] text-muted-foreground">
                + {allStops.length - previewStops.length} more stops
              </p>
            )}
            <p className="mt-3 flex items-center gap-1.5 border-t border-border pt-3 text-[0.6rem] text-muted-foreground">
              <GripVertical aria-hidden className="size-3" />
              {pluralize(state.days.length, "day")} ·{" "}
              {pluralize(activityCount(state.days), "stop")}
            </p>
          </SidebarCard>
        </>
      )}

      {step === 2 && (
        <>
          <SidebarCard>
            <p className="flex items-center gap-2 text-xs font-semibold text-foreground">
              <Images aria-hidden className="size-3.5 text-travel-deep" />
              Gallery composition
            </p>
            <p className="mt-2 font-heading text-2xl font-semibold tracking-[-0.04em] text-foreground">
              {gallery.length}
              <span className="ml-1 font-sans text-xs font-normal text-muted-foreground">
                {gallery.length === 1 ? "photo" : "photos"}
              </span>
            </p>
            <p className="mt-1 text-[0.65rem] leading-5 text-muted-foreground">
              One cover plus {Math.max(0, gallery.length - 1)} deduped destination
              {gallery.length - 1 === 1 ? " photo" : " photos"}. No stock or
              placeholder images are added.
            </p>
            {gallery.length > 0 && (
              <div className="mt-3 grid grid-cols-3 gap-1.5">
                {gallery.slice(0, 3).map((item) => (
                  <div
                    key={item.id}
                    className="relative aspect-square overflow-hidden rounded-lg bg-mist"
                  >
                    <Image
                      src={item.src}
                      unoptimized={item.src.startsWith("/api/media/")}
                      alt={item.place}
                      fill
                      sizes="90px"
                      className="object-cover"
                    />
                    {item.isCover && (
                      <span className="absolute inset-x-0 bottom-0 bg-forest/80 px-1 py-0.5 text-center text-[0.5rem] font-semibold text-lime">
                        Cover
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </SidebarCard>

          <SidebarCard className="bg-muted/40">
            <p className="flex items-center gap-2 text-xs font-semibold text-foreground">
              <CircleAlert aria-hidden className="size-3.5 text-travel-deep" />
              What is real here
            </p>
            <p className="mt-2 text-[0.68rem] leading-5 text-muted-foreground">
              The public gallery is derived from the cover and destination covers
              already published on TosDer. Uploads, gallery ordering, and separate
              captions need storage and new database fields, so they aren&apos;t
              offered in this MVP.
            </p>
          </SidebarCard>
        </>
      )}

      {step === 3 && (
        <>
          <SidebarCard>
            <div className="flex items-center justify-between gap-2">
              <p className="flex items-center gap-2 text-xs font-semibold text-foreground">
                {ready ? (
                  <Check aria-hidden className="size-3.5 text-success" />
                ) : (
                  <CircleAlert aria-hidden className="size-3.5 text-warning" />
                )}
                Publish readiness
              </p>
              <span
                className={cn(
                  "rounded-full px-2 py-0.5 text-[0.58rem] font-semibold",
                  ready
                    ? "bg-success/10 text-success"
                    : "bg-warning/10 text-foreground",
                )}
              >
                {ready ? "Ready" : `${blocking.length} to fix`}
              </span>
            </div>
            <div
              className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={blocking.length + recommendations.length}
              aria-valuenow={recommendations.length}
              aria-label="Publish readiness"
            >
              <div
                className={cn(
                  "h-full rounded-full transition-[width]",
                  ready ? "bg-success" : "bg-lime",
                )}
                style={{
                  width: `${
                    blocking.length + recommendations.length === 0
                      ? 100
                      : Math.max(
                          12,
                          Math.round(
                            (recommendations.length /
                              (blocking.length + recommendations.length)) *
                              100,
                          ),
                        )
                  }%`,
                }}
              />
            </div>
            <p className="mt-2 text-[0.68rem] leading-5 text-muted-foreground">
              {ready
                ? "No blocking issues. The recommendations below are optional polish."
                : "Fix the blocking items in the review checklist before publishing."}
            </p>
            <div className="mt-3 rounded-xl bg-forest px-3 py-2.5 text-cream">
              <p className="text-[0.55rem] uppercase tracking-[0.12em] text-lime">
                {state.status === "published" ? "Published route" : "Draft is private"}
              </p>
              <p className="mt-1 text-[0.65rem] leading-5 text-cream/80">
                {state.status === "published"
                  ? "This route is already public. Publishing again updates it; saving a draft removes it from the public library."
                  : "Publishing makes this route visible in Templates. Your draft stays yours until then."}
              </p>
            </div>
          </SidebarCard>

          <SidebarCard>
            <p className="flex items-center gap-2 text-xs font-semibold text-foreground">
              <Wallet aria-hidden className="size-3.5 text-travel-deep" />
              At a glance
            </p>
            <div className="mt-3 space-y-2 text-[0.68rem] text-muted-foreground">
              <div className="flex items-center justify-between gap-2">
                <span>Days</span>
                <span className="nums font-semibold text-foreground">
                  {state.days.length}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span>Stops</span>
                <span className="nums font-semibold text-foreground">
                  {activityCount(state.days)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span>Calculated stops</span>
                <span className="nums font-semibold text-foreground">
                  {formatCurrency(costs.total)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span>Your estimate</span>
                <span className="nums font-semibold text-foreground">
                  {formatCurrency(Number(state.estimatedBudget) || 0)}
                </span>
              </div>
            </div>
          </SidebarCard>
        </>
      )}
    </aside>
  );
}
