"use client";

import Image from "next/image";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  ChevronRight,
  Circle,
  Clock3,
  Images,
  Lightbulb,
  Loader2,
  MapPin,
  Send,
  Sparkles,
  Trash2,
  Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { cn, formatCurrency, formatTime, initials, pluralize } from "@/lib/utils";
import {
  activityCount,
  budgetComparison,
  costLabel,
  derivedProvinces,
  issuePathLabel,
  summarizeCosts,
  type BuilderState,
  type CreatorInfo,
  type DestinationOption,
  type GalleryItem,
  type StudioIssue,
  type StudioRecommendation,
} from "./types";

function issueContext(issue: StudioIssue, state: BuilderState) {
  const parts = issue.path.split(".");
  if (parts[0] === "days") {
    const dayIndex = Number(parts[1]);
    const day = state.days[dayIndex];
    if (parts[2] === "activities" && parts[3] !== undefined) {
      const activity = day?.activities[Number(parts[3])];
      return `Day ${dayIndex + 1} · ${activity?.title || "Untitled stop"}`;
    }
    return `Day ${dayIndex + 1}${day?.title ? ` · ${day.title}` : ""}`;
  }
  switch (issue.path) {
    case "title":
      return "Trip title";
    case "description":
      return "Description";
    case "province":
      return "Province";
    case "category":
      return "Trip style";
    case "coverImageUrl":
      return "Cover photo";
    case "estimatedBudget":
      return "Budget estimate";
    default:
      return "Trip details";
  }
}

export function StepReview({
  state,
  creator,
  destinations,
  gallery,
  blocking,
  recommendations,
  serverError,
  serverIssues,
  pending,
  canDelete,
  onGoToIssue,
  onPublish,
  onSaveDraft,
  onDelete,
}: {
  state: BuilderState;
  creator: CreatorInfo;
  destinations: DestinationOption[];
  gallery: GalleryItem[];
  blocking: StudioIssue[];
  recommendations: StudioRecommendation[];
  serverError: string;
  serverIssues: Array<{ path: string; message: string }>;
  pending: "draft" | "published" | "delete" | null;
  canDelete: boolean;
  onGoToIssue: (issue: StudioIssue) => void;
  onPublish: () => void;
  onSaveDraft: () => void;
  onDelete: () => void;
}) {
  const costs = summarizeCosts(state.days);
  const comparison = budgetComparison(costs.total, Number(state.estimatedBudget) || 0);
  const provinces = derivedProvinces(state, destinations);
  const ready = blocking.length === 0;

  return (
    <div className="space-y-5">
      <header>
        <p className="text-[0.62rem] font-bold uppercase tracking-[0.18em] text-travel-deep">
          Step 4 of 4 · Review & publish
        </p>
        <h2 className="mt-2 font-heading text-[clamp(1.8rem,3.2vw,2.6rem)] font-semibold leading-[1.02] tracking-[-0.045em] text-foreground">
          Ready to inspire someone?
        </h2>
        <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
          Read it the way a traveler would. Fix anything blocking, then publish
          the route or keep it as a private draft.
        </p>
      </header>

      <section className="overflow-hidden rounded-[14px] border border-border bg-card">
        <div className="grid gap-0 md:grid-cols-[0.9fr_1.1fr]">
          <div className="relative aspect-[16/10] bg-mist md:aspect-auto md:min-h-[250px]">
            {state.coverImageUrl ? (
              <Image
                src={state.coverImageUrl}
                unoptimized={state.coverImageUrl.startsWith("/api/media/")}
                alt={state.title ? `${state.title} cover` : "Route cover"}
                fill
                sizes="(max-width: 768px) 100vw, 420px"
                className="object-cover"
              />
            ) : null}
            <span className="absolute left-3 top-3 rounded-full bg-cream/95 px-2.5 py-1 text-[0.55rem] font-bold uppercase tracking-[0.12em] text-forest">
              {state.category}
            </span>
            {state.status === "draft" && (
              <span className="absolute right-3 top-3 rounded-full bg-forest/80 px-2.5 py-1 text-[0.55rem] font-semibold uppercase tracking-[0.1em] text-lime backdrop-blur">
                Draft
              </span>
            )}
          </div>

          <div className="p-4 sm:p-5">
            <div className="flex flex-wrap gap-1.5">
              {provinces.map((province) => (
                <span
                  key={province}
                  className="inline-flex items-center gap-1 rounded-full border border-border bg-muted px-2 py-0.5 text-[0.6rem] text-muted-foreground"
                >
                  <MapPin aria-hidden className="size-2.5 text-travel-deep" />
                  {province}
                </span>
              ))}
            </div>

            <h3 className="mt-3 font-heading text-[clamp(1.3rem,2.4vw,1.8rem)] font-semibold leading-[1.05] tracking-[-0.04em] text-foreground">
              {state.title.trim() || "Untitled route"}
            </h3>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              {state.description.trim() || "No description yet."}
            </p>

            <div className="mt-4 grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
              <div className="rounded-xl bg-muted/50 px-2.5 py-2">
                <p className="nums font-semibold text-foreground">
                  {state.days.length}
                </p>
                <p className="text-[0.58rem] text-muted-foreground">
                  {state.days.length === 1 ? "day" : "days"}
                </p>
              </div>
              <div className="rounded-xl bg-muted/50 px-2.5 py-2">
                <p className="nums font-semibold text-foreground">
                  {activityCount(state.days)}
                </p>
                <p className="text-[0.58rem] text-muted-foreground">
                  {activityCount(state.days) === 1 ? "stop" : "stops"}
                </p>
              </div>
              <div className="rounded-xl bg-muted/50 px-2.5 py-2">
                <p className="nums font-semibold text-foreground">
                  {formatCurrency(costs.total)}
                </p>
                <p className="text-[0.58rem] text-muted-foreground">
                  calculated
                </p>
              </div>
              <div className="rounded-xl bg-muted/50 px-2.5 py-2">
                <p className="nums font-semibold text-foreground">
                  {formatCurrency(Number(state.estimatedBudget) || 0)}
                </p>
                <p className="text-[0.58rem] text-muted-foreground">
                  your estimate
                </p>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-2.5 border-t border-border pt-3">
              <span className="relative size-8 shrink-0 overflow-hidden rounded-full bg-mist ring-2 ring-lime/70">
                {creator.avatarUrl ? (
                  <Image
                    src={creator.avatarUrl}
                    alt=""
                    fill
                    sizes="32px"
                    className="object-cover"
                  />
                ) : (
                  <span className="flex size-full items-center justify-center text-[0.6rem] font-bold text-forest">
                    {initials(creator.name) || "T"}
                  </span>
                )}
              </span>
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-foreground">
                  {creator.name || "You"}
                </p>
                <p className="text-[0.6rem] text-muted-foreground">
                  Creator attribution on the public route
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="readiness-heading"
        className={cn(
          "rounded-2xl border p-4 sm:p-5",
          ready
            ? "border-success/30 bg-success/5"
            : "border-warning/35 bg-warning/5",
        )}
      >
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h3
              id="readiness-heading"
              className="flex items-center gap-2 font-heading text-lg font-semibold tracking-[-0.02em] text-foreground"
            >
              {ready ? (
                <Check aria-hidden className="size-4 text-success" />
              ) : (
                <AlertTriangle aria-hidden className="size-4 text-warning" />
              )}
              Readiness checklist
            </h3>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">
              {ready
                ? "Nothing is blocking publication. The recommendations below are optional."
                : `${blocking.length} blocking ${
                    blocking.length === 1 ? "issue" : "issues"
                  } to fix before publishing.`}
            </p>
          </div>
          <span
            className={cn(
              "rounded-full px-2.5 py-1 text-[0.6rem] font-semibold",
              ready
                ? "bg-success/10 text-success"
                : "bg-warning/15 text-foreground",
            )}
          >
            {ready ? "Ready" : "Needs attention"}
          </span>
        </div>

        {blocking.length > 0 && (
          <ul className="mt-3 space-y-1.5">
            {blocking.map((issue, index) => (
              <li key={`${issue.path}-${index}`}>
                <button
                  type="button"
                  onClick={() => onGoToIssue(issue)}
                  className="flex w-full items-start gap-2 rounded-xl border border-transparent bg-background/65 px-3 py-2 text-left transition-colors hover:border-border hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  <Circle
                    aria-hidden
                    className="mt-0.5 size-2.5 shrink-0 fill-warning text-warning"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[0.68rem] font-semibold text-foreground">
                      {issueContext(issue, state)}
                    </span>
                    <span className="mt-0.5 block text-[0.65rem] leading-5 text-muted-foreground">
                      {issue.message}
                    </span>
                  </span>
                  <ChevronRight
                    aria-hidden
                    className="mt-0.5 size-3.5 shrink-0 text-muted-foreground"
                  />
                </button>
              </li>
            ))}
          </ul>
        )}

        {ready && (
          <div className="mt-3 flex items-start gap-2 rounded-xl bg-background/65 px-3 py-2.5 text-xs leading-5 text-muted-foreground">
            <Check aria-hidden className="mt-0.5 size-3.5 shrink-0 text-success" />
            <p>
              Required basics, covers, stops, times, locations, and costs are all
              in place.
            </p>
          </div>
        )}

        {recommendations.length > 0 && (
          <div className="mt-4">
            <p className="flex items-center gap-1.5 text-[0.62rem] font-bold uppercase tracking-[0.14em] text-muted-foreground">
              <Lightbulb aria-hidden className="size-3.5 text-travel-deep" />
              Recommendations
            </p>
            <ul className="mt-2 space-y-1.5">
              {recommendations.map((recommendation) => (
                <li key={recommendation.id}>
                  <button
                    type="button"
                    onClick={() => {
                      if (recommendation.target) {
                        onGoToIssue({
                          path: recommendation.id,
                          message: recommendation.detail,
                          target: recommendation.target,
                        });
                      }
                    }}
                    className="flex w-full items-start gap-2 rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-background/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  >
                    <Sparkles
                      aria-hidden
                      className="mt-0.5 size-3.5 shrink-0 text-travel-deep"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block text-[0.68rem] font-medium text-foreground">
                        {recommendation.label}
                      </span>
                      <span className="mt-0.5 block text-[0.65rem] leading-5 text-muted-foreground">
                        {recommendation.detail}
                      </span>
                    </span>
                    {recommendation.target && (
                      <ArrowRight
                        aria-hidden
                        className="mt-0.5 size-3.5 shrink-0 text-muted-foreground"
                      />
                    )}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <section className="rounded-[14px] border border-border bg-card p-4 sm:p-5">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h3 className="font-heading text-lg font-semibold tracking-[-0.02em] text-foreground">
              Day by day
            </h3>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">
              What a traveler copies when they use this route.
            </p>
          </div>
          <p className="nums text-[0.65rem] text-muted-foreground">
            {pluralize(state.days.length, "day")} ·{" "}
            {pluralize(activityCount(state.days), "stop")}
          </p>
        </div>

        <ol className="mt-4 space-y-3">
          {state.days.map((day, dayIndex) => {
            const summary = summarizeCosts([day]);
            return (
              <li
                key={day.id}
                className="rounded-xl border border-border bg-background p-3.5"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex items-start gap-2.5">
                    <span className="nums flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-xs font-bold text-primary-foreground">
                      {String(dayIndex + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-foreground">
                        {day.title || `Day ${dayIndex + 1}`}
                      </p>
                      {day.description && (
                        <p className="mt-0.5 text-[0.68rem] leading-5 text-muted-foreground">
                          {day.description}
                        </p>
                      )}
                    </div>
                  </div>
                  <p className="flex items-center gap-1 text-[0.65rem] text-muted-foreground">
                    <Wallet aria-hidden className="size-3" />
                    {summary.unknownCount > 0
                      ? `${formatCurrency(summary.total)} + ${summary.unknownCount} unset`
                      : formatCurrency(summary.total)}
                  </p>
                </div>

                {day.activities.length === 0 ? (
                  <p className="mt-2 rounded-lg bg-warning/10 px-2.5 py-2 text-[0.65rem] text-foreground">
                    No stops yet.
                  </p>
                ) : (
                  <ul className="mt-2.5 space-y-1.5">
                    {day.activities.map((activity, activityIndex) => (
                      <li
                        key={activity.id}
                        className="flex items-start gap-2 text-[0.68rem] text-muted-foreground"
                      >
                        <span className="nums mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full bg-muted text-[0.55rem] font-bold text-foreground">
                          {activityIndex + 1}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-foreground">
                            {activity.title || "Untitled stop"}
                          </span>
                          <span className="mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
                            <span className="inline-flex items-center gap-1">
                              <Clock3 aria-hidden className="size-2.5" />
                              {activity.timeLabel || `${formatTime(activity.startTime)} – ${formatTime(activity.endTime)}`}
                            </span>
                            <span className="inline-flex min-w-0 items-center gap-1">
                              <MapPin aria-hidden className="size-2.5 shrink-0" />
                              <span className="truncate">
                                {activity.location || "Location not set"}
                              </span>
                            </span>
                            <span>{costLabel(activity.estimatedCost)}</span>
                          </span>
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            );
          })}
        </ol>
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-[14px] border border-border bg-card p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="flex items-center gap-2 font-heading text-base font-semibold tracking-[-0.02em] text-foreground">
              <Images aria-hidden className="size-4 text-travel-deep" />
              Gallery preview
            </h3>
            <span className="text-[0.65rem] text-muted-foreground">
              {pluralize(gallery.length, "photo")}
            </span>
          </div>
          {gallery.length > 0 ? (
            <div className="mt-3 grid grid-cols-4 gap-1.5">
              {gallery.slice(0, 4).map((item) => (
                <div
                  key={item.id}
                  className="relative aspect-square overflow-hidden rounded-lg bg-mist"
                  title={`${item.place} — ${item.caption}`}
                >
                  <Image
                    src={item.src}
                    unoptimized={item.src.startsWith("/api/media/")}
                    alt={item.alt}
                    fill
                    sizes="110px"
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
          ) : (
            <p className="mt-3 rounded-lg bg-muted/50 px-3 py-4 text-center text-xs text-muted-foreground">
              No gallery photos yet.
            </p>
          )}
          <p className="mt-3 text-[0.65rem] leading-5 text-muted-foreground">
            Derived from the cover and destination stops. The public gallery
            dedupes photos by image URL.
          </p>
        </section>

        <section className="rounded-[14px] border border-border bg-card p-4 sm:p-5">
          <h3 className="flex items-center gap-2 font-heading text-base font-semibold tracking-[-0.02em] text-foreground">
            <Wallet aria-hidden className="size-4 text-travel-deep" />
            Budget and status
          </h3>
          <dl className="mt-3 space-y-2 text-xs">
            <div className="flex items-center justify-between gap-2">
              <dt className="text-muted-foreground">Calculated from stops</dt>
              <dd className="nums font-semibold text-foreground">
                {formatCurrency(costs.total)}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="text-muted-foreground">Your estimate</dt>
              <dd className="nums font-semibold text-foreground">
                {formatCurrency(Number(state.estimatedBudget) || 0)}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="text-muted-foreground">Comparison</dt>
              <dd
                className={cn(
                  "text-right font-medium",
                  comparison.tone === "over"
                    ? "text-destructive"
                    : "text-foreground",
                )}
              >
                {costs.unknownCount > 0
                  ? `Partial · ${costs.unknownCount} unset`
                  : comparison.text}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="text-muted-foreground">Status</dt>
              <dd className="font-medium text-foreground">
                {state.status === "published" ? "Published" : "Draft"}
              </dd>
            </div>
          </dl>
          <p className="mt-3 text-[0.65rem] leading-5 text-muted-foreground">
            Only costs entered on stops are counted. Transport and accommodation
            aren&apos;t estimated automatically.
          </p>
        </section>
      </div>

      {serverError && (
        <div
          id="studio-server-error"
          role="alert"
          className="rounded-2xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
        >
          <p className="font-medium">{serverError}</p>
          {serverIssues.length > 0 && (
            <ul className="mt-1.5 list-disc space-y-1 pl-5 text-xs">
              {serverIssues.slice(0, 8).map((issue) => (
                <li key={`${issue.path}-${issue.message}`}>
                  {issue.path
                    ? `${issuePathLabel(issue.path, state.days)}: `
                    : ""}
                  {issue.message}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <section className="rounded-[14px] border border-border bg-card p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-heading text-lg font-semibold tracking-[-0.02em] text-foreground">
              Ready when you are.
            </h3>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">
              Save as a private draft, or publish this route for the community.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              className="h-11 rounded-xl border-border"
              onClick={onSaveDraft}
              disabled={pending !== null}
            >
              {pending === "draft" ? (
                <Loader2 aria-hidden className="size-4 animate-spin" />
              ) : (
                <Sparkles aria-hidden className="size-4" />
              )}
              Save draft
            </Button>
            <Button
              type="button"
              className="h-11 rounded-xl bg-lime font-semibold text-forest hover:bg-lime-deep"
              onClick={onPublish}
              disabled={pending !== null}
            >
              {pending === "published" ? (
                <Loader2 aria-hidden className="size-4 animate-spin" />
              ) : (
                <Send aria-hidden className="size-4" />
              )}
              {state.status === "published" ? "Update published" : "Publish template"}
            </Button>
          </div>
        </div>
        {!ready && (
          <p className="mt-3 rounded-xl bg-warning/10 px-3 py-2 text-[0.68rem] leading-5 text-foreground">
            Publishing is blocked until the checklist above is clear. You can still
            save a draft, but the existing server validation may still ask for the
            missing required fields.
          </p>
        )}
      </section>

      {canDelete && (
        <div className="flex flex-col gap-3 rounded-2xl border border-destructive/20 bg-destructive/5 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-foreground">Delete this template</p>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">
              Personal trips already copied by other travelers are preserved.
            </p>
          </div>
          <AlertDialog>
            <AlertDialogTrigger
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-destructive/30 bg-background px-4 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50"
              disabled={pending === "delete"}
            >
              {pending === "delete" ? (
                <Loader2 aria-hidden className="size-4 animate-spin" />
              ) : (
                <Trash2 aria-hidden className="size-4" />
              )}
              Delete template
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete this template?</AlertDialogTitle>
                <AlertDialogDescription>
                  This removes the route and its itinerary. Personal trips already
                  copied by other travelers are preserved.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel className="h-11 rounded-lg">
                  Cancel
                </AlertDialogCancel>
                <AlertDialogAction
                  className="h-11 rounded-lg bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  onClick={onDelete}
                >
                  Delete template
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      )}
    </div>
  );
}
