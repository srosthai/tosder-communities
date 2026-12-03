"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  Lock,
  MoreHorizontal,
  Pencil,
  Trash2,
  Wallet,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { TripProgressSummary } from "@/features/trips/activity-status";
import { formatCurrency, pluralize } from "@/lib/utils";
import type {
  CostSummary,
  DayProgress,
  WorkspaceSourceTemplate,
} from "./types";
import { formatTripDateRange } from "./types";

type HeroCover =
  | { src: string; alt: string; kind: "template" | "destination" }
  | null;

function FallbackCover() {
  return (
    <div aria-hidden className="absolute inset-0 overflow-hidden bg-forest">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_18%,#35501f_0%,#18251d_52%,#101a13_100%)]" />
      <svg
        className="absolute inset-0 h-full w-full opacity-[0.28]"
        viewBox="0 0 900 460"
        preserveAspectRatio="none"
        fill="none"
      >
        <path
          d="M-40 388C95 318 166 354 262 266S432 168 536 232 712 130 946 172"
          stroke="#c5f36b"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M-40 430C108 364 196 402 300 314S470 220 574 282 746 186 946 226"
          stroke="#f5f5ef"
          strokeOpacity="0.16"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <path
          d="M-40 346C84 284 150 306 238 226S406 120 512 180 690 78 946 120"
          stroke="#f5f5ef"
          strokeOpacity="0.12"
          strokeWidth="1"
          strokeLinecap="round"
        />
        <circle cx="262" cy="266" r="5" fill="#c5f36b" />
        <circle cx="536" cy="232" r="5" fill="#c5f36b" />
        <circle cx="262" cy="266" r="16" stroke="#c5f36b" strokeOpacity="0.25" />
        <circle cx="536" cy="232" r="16" stroke="#c5f36b" strokeOpacity="0.25" />
      </svg>
      <div className="absolute bottom-4 right-5 rounded-full border border-cream/15 px-2.5 py-1 text-[0.55rem] font-semibold uppercase tracking-[0.16em] text-cream/55">
        Private route
      </div>
    </div>
  );
}

export function TripHero({
  title,
  sourceTemplate,
  cover,
  startDate,
  dayCount,
  activityCount,
  progress,
  costs,
  onEdit,
  onDelete,
  onOpenBudget,
}: {
  title: string;
  sourceTemplate: WorkspaceSourceTemplate | null;
  cover: HeroCover;
  startDate: string | null;
  dayCount: number;
  activityCount: number;
  progress: DayProgress;
  costs: CostSummary;
  onEdit: () => void;
  onDelete: () => void;
  onOpenBudget: () => void;
}) {
  const dateLabel = formatTripDateRange(startDate, dayCount);
  const sourcePublished =
    sourceTemplate !== null && sourceTemplate.status === "published";

  return (
    <section className="overflow-hidden rounded-[24px] border border-border bg-card shadow-card sm:rounded-[28px]">
      <div className="grid lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="relative min-h-[300px] overflow-hidden sm:min-h-[340px] lg:min-h-[370px]">
          {cover ? (
            <Image
              src={cover.src}
              unoptimized={cover.src.startsWith("/api/media/")}
              alt={cover.alt}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 68vw"
              className="object-cover"
            />
          ) : (
            <FallbackCover />
          )}
          <div
            aria-hidden
            className="absolute inset-0 bg-gradient-to-t from-forest via-forest/72 to-forest/15"
          />
          <div
            aria-hidden
            className="absolute inset-0 bg-[radial-gradient(circle_at_85%_10%,rgba(197,243,107,0.12),transparent_45%)]"
          />

          <div className="relative flex h-full min-h-[300px] flex-col justify-between gap-8 p-4 sm:min-h-[340px] sm:p-6 lg:min-h-[370px] lg:p-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Link
                href="/my-trips"
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-cream/20 bg-forest/25 px-3 text-[0.68rem] font-semibold text-cream backdrop-blur transition-colors hover:bg-forest/45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cream"
              >
                <ArrowLeft aria-hidden className="size-3.5" />
                Back to My Trips
              </Link>

              <div className="flex items-center gap-1.5">
                <span className="inline-flex h-9 items-center gap-1.5 rounded-full border border-cream/20 bg-forest/25 px-3 text-[0.62rem] font-semibold uppercase tracking-[0.1em] text-cream backdrop-blur">
                  <Lock aria-hidden className="size-3" />
                  Private trip
                </span>
                <DropdownMenu>
                  <DropdownMenuTrigger
                    aria-label="Trip settings"
                    className="inline-flex size-9 items-center justify-center rounded-full border border-cream/20 bg-forest/25 text-cream outline-none backdrop-blur transition-colors hover:bg-forest/45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cream"
                  >
                    <MoreHorizontal aria-hidden className="size-4" />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="min-w-52">
                    <DropdownMenuItem className="gap-2" onClick={onEdit}>
                      <Pencil aria-hidden className="size-4" />
                      Edit trip details
                    </DropdownMenuItem>
                    {sourcePublished && sourceTemplate && (
                      <DropdownMenuItem
                        className="gap-2"
                        render={
                          <Link href={`/templates/${sourceTemplate.slug}`} />
                        }
                      >
                        <ExternalLink aria-hidden className="size-4" />
                        View original template
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      variant="destructive"
                      className="gap-2"
                      onClick={onDelete}
                    >
                      <Trash2 aria-hidden className="size-4" />
                      Delete trip
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>

            <div className="max-w-2xl">
              {sourceTemplate ? (
                <p className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[0.62rem] font-semibold uppercase tracking-[0.12em] text-cream/70">
                  <span>Personal trip</span>
                  <span aria-hidden className="text-cream/35">
                    /
                  </span>
                  <span className="normal-case tracking-normal text-cream/85">
                    From {sourceTemplate.title}
                  </span>
                </p>
              ) : (
                <p className="text-[0.62rem] font-semibold uppercase tracking-[0.12em] text-cream/70">
                  Personal trip
                </p>
              )}
              <h1 className="mt-2 text-[clamp(1.8rem,4.4vw,3.1rem)] font-bold leading-[1.02] tracking-[-0.045em] text-cream [text-wrap:balance]">
                {title}
              </h1>
              <p className="mt-2.5 line-clamp-3 max-w-xl text-xs leading-5 text-cream/78 sm:text-[0.8rem] sm:leading-6">
                {sourceTemplate?.description ||
                  "Your private working copy. Adjust dates, stops, notes, and estimated costs without changing the original route."}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[0.68rem] font-medium text-cream/80">
                <span>{dateLabel}</span>
                <span aria-hidden className="size-1 rounded-full bg-cream/35" />
                <span>{pluralize(dayCount, "day")}</span>
                <span aria-hidden className="size-1 rounded-full bg-cream/35" />
                <span>{pluralize(activityCount, "stop")}</span>
                {sourceTemplate && (
                  <>
                    <span aria-hidden className="size-1 rounded-full bg-cream/35" />
                    <span>{sourceTemplate.province}</span>
                  </>
                )}
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={onEdit}
                  className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-lime px-4 text-xs font-bold text-forest transition-colors hover:bg-lime-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cream"
                >
                  <Pencil aria-hidden className="size-3.5" />
                  Edit trip
                </button>
                {sourcePublished && sourceTemplate ? (
                  <Link
                    href={`/templates/${sourceTemplate.slug}`}
                    className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-cream/30 bg-cream/10 px-4 text-xs font-semibold text-cream backdrop-blur transition-colors hover:bg-cream/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cream"
                  >
                    View original template
                    <ExternalLink aria-hidden className="size-3.5" />
                  </Link>
                ) : sourceTemplate ? (
                  <span className="inline-flex h-10 items-center rounded-lg border border-cream/20 px-3 text-[0.66rem] text-cream/65">
                    Original template is no longer published
                  </span>
                ) : null}
                <button
                  type="button"
                  onClick={onOpenBudget}
                  className="inline-flex h-10 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold text-cream/80 transition-colors hover:text-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cream"
                >
                  <Wallet aria-hidden className="size-3.5" />
                  Budget
                  <ArrowRight aria-hidden className="size-3" />
                </button>
              </div>
            </div>
          </div>
        </div>

        <aside className="flex flex-col justify-between gap-3 border-t border-border bg-card p-4 sm:gap-5 sm:p-6 lg:border-l lg:border-t-0">
          <div>
            <div className="flex items-center justify-between gap-3">
              <p className="text-[0.62rem] font-semibold uppercase tracking-[0.13em] text-travel-deep">
                Trip progress
              </p>
              <span className="rounded-full border border-border bg-muted px-2 py-0.5 text-[0.6rem] font-semibold text-muted-foreground">
                {progress.percent}%
              </span>
            </div>
            <div className="mt-3.5">
              <TripProgressSummary
                completed={progress.completed}
                total={progress.activeTotal}
                className="border-0 bg-transparent px-0 py-0"
              />
            </div>
            {progress.skipped > 0 && (
              <p className="mt-1.5 text-[0.64rem] leading-4 text-muted-foreground">
                {progress.skipped} skipped{" "}
                {progress.skipped === 1 ? "stop is" : "stops are"} excluded from
                the completion percentage.
              </p>
            )}
            {progress.activeTotal === 0 && (
              <p className="mt-1.5 text-[0.64rem] leading-4 text-muted-foreground">
                No active stops yet. Add a stop or reopen a skipped one.
              </p>
            )}
            {progress.onTrip > 0 && (
              <p className="mt-1.5 flex items-center gap-1.5 text-[0.64rem] font-medium text-travel-deep">
                <span
                  aria-hidden
                  className="size-1.5 rounded-full bg-lime-deep"
                />
                {progress.onTrip} on the trip right now
              </p>
            )}
          </div>

          <div className="border-t border-border pt-4">
            <p className="text-[0.62rem] font-semibold uppercase tracking-[0.13em] text-travel-deep">
              Estimated activity costs
            </p>
            <p className="nums mt-1.5 font-heading text-3xl font-bold leading-none text-foreground">
              {formatCurrency(costs.total)}
            </p>
            <p className="mt-1.5 text-[0.66rem] leading-4 text-muted-foreground">
              {activityCount} {activityCount === 1 ? "stop" : "stops"} ·{" "}
              {costs.freeCount} free · {costs.knownCount} costed
            </p>
            {costs.unknownCount > 0 && (
              <p className="mt-1 text-[0.64rem] text-warning">
                {costs.unknownCount} without a recorded cost
              </p>
            )}
            <button
              type="button"
              onClick={onOpenBudget}
              className="mt-3 inline-flex items-center gap-1 text-[0.68rem] font-semibold text-travel-deep transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              Know before you go
              <ArrowRight aria-hidden className="size-3" />
            </button>
          </div>

          <div className="hidden grid-cols-3 gap-2 border-t border-border pt-4 sm:grid">
            <div>
              <p className="text-[0.55rem] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                Remaining
              </p>
              <p className="nums mt-0.5 text-base font-bold text-foreground">
                {Math.max(0, progress.activeTotal - progress.completed)}
              </p>
            </div>
            <div>
              <p className="text-[0.55rem] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                On trip
              </p>
              <p className="nums mt-0.5 text-base font-bold text-foreground">
                {progress.onTrip}
              </p>
            </div>
            <div>
              <p className="text-[0.55rem] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                Skipped
              </p>
              <p className="nums mt-0.5 text-base font-bold text-foreground">
                {progress.skipped}
              </p>
            </div>
          </div>

          <div className="hidden rounded-xl border border-border bg-muted/45 px-3 py-2.5 sm:block">
            <p className="flex items-start gap-1.5 text-[0.63rem] leading-4 text-muted-foreground">
              <Lock aria-hidden className="mt-0.5 size-3 shrink-0 text-travel-deep" />
              <span>
                Only you can open this trip. Editing it never changes the published
                template or creator rankings.
              </span>
            </p>
          </div>
        </aside>
      </div>
    </section>
  );
}
