import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { LeaderboardCreator } from "@/db/queries";
import { cn, pluralize } from "@/lib/utils";
import { CreatorAvatar } from "./creator-avatar";
import styles from "./community.module.css";

function CrownMark({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 48 42"
      fill="none"
      className={cn("-rotate-6 text-forest", className)}
    >
      <path
        d="M5 30 8 10l10 8 6-12 6 12 10-8 3 20H5Z"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path
        d="M7 35h34"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <circle cx="8" cy="10" r="2" fill="currentColor" />
      <circle cx="24" cy="6" r="2" fill="currentColor" />
      <circle cx="40" cy="10" r="2" fill="currentColor" />
    </svg>
  );
}

const placeLabel = ["First", "Second", "Third"];

export function CommunityPodium({
  leaders,
  scope,
  monthLabel,
}: {
  leaders: LeaderboardCreator[];
  scope: "monthly" | "all-time";
  monthLabel: string;
}) {
  const podium = leaders.slice(0, 3);
  if (podium.length === 0) return null;
  const count = podium.length;

  const layoutClass =
    count === 1
      ? "grid-cols-1"
      : count === 2
        ? "grid-cols-2 sm:grid-cols-2"
        : "grid-cols-2 sm:grid-cols-3";

  return (
    <section aria-labelledby="podium-heading">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="inline-flex items-center gap-2 text-[0.62rem] font-bold uppercase tracking-[0.16em] text-travel-deep">
            <span className="size-1.5 rounded-full bg-lime-deep" aria-hidden />
            Top of the board
          </p>
          <h2
            id="podium-heading"
            className="display mt-2 text-[clamp(2rem,3.5vw,3rem)] text-foreground"
          >
            The podium.
          </h2>
        </div>
        <span className="inline-flex h-8 items-center rounded-full border border-border bg-card px-3 text-[0.62rem] font-bold uppercase tracking-[0.12em] text-foreground/70">
          {scope === "monthly" ? monthLabel : "All time"}
        </span>
      </div>

      <div className={cn("mt-5 grid items-end gap-2.5 sm:gap-3", layoutClass)}>
        {podium.map((leader, index) => {
          const place = index + 1;
          const first = place === 1;
          const third = place === 3;
          const spanClass =
            count === 1
              ? ""
              : count === 2
                ? "col-span-2 sm:col-span-1"
                : first
                  ? "col-span-2 sm:col-span-1"
                  : "col-span-1";

          return (
            <Link
              key={leader.profile.id}
              href={`/creators/${leader.profile.id}`}
              style={{ animationDelay: `${index * 70}ms` }}
              className={cn(
                styles.enter,
                spanClass,
                "group relative flex flex-col overflow-hidden rounded-[1.75rem] p-4 transition-[transform,box-shadow] duration-200 hover:-translate-y-1 hover:shadow-float focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:p-5",
                third ? "text-foreground" : "text-forest",
                first
                  ? "bg-lime sm:order-2 sm:min-h-[380px]"
                  : place === 2
                    ? "bg-lavender sm:order-1 sm:min-h-[315px]"
                    : "border border-border bg-secondary sm:order-3 sm:min-h-[315px] dark:bg-card",
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span
                    className={cn(
                      "display tabular-nums block text-[2.9rem] leading-[0.8] sm:text-[3.4rem]",
                      third ? "text-foreground" : "text-forest",
                    )}
                  >
                    #{place}
                  </span>
                  <span
                    className={cn(
                      "mt-2 block text-[0.55rem] font-bold uppercase tracking-[0.16em]",
                      third ? "text-muted-foreground" : "text-forest/75",
                    )}
                  >
                    {placeLabel[index]}
                  </span>
                </div>
                {first ? (
                  <CrownMark className="size-10 sm:size-11" />
                ) : (
                  <ArrowUpRight
                    aria-hidden
                    className={cn(
                      "size-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5",
                      third ? "text-muted-foreground" : "text-forest/60",
                    )}
                  />
                )}
              </div>

              <div className="mt-4 flex flex-1 flex-col items-center text-center">
                <CreatorAvatar
                  name={leader.profile.displayName}
                  avatarUrl={leader.profile.avatarUrl}
                  sizes={
                    first
                      ? "(min-width: 640px) 96px, 88px"
                      : "(min-width: 640px) 80px, 64px"
                  }
                  className={cn(
                    "border-4 shadow-sm",
                    third ? "border-card" : "border-white/80",
                    first ? "size-[5.5rem] sm:size-24" : "size-16 sm:size-20",
                  )}
                  fallbackClassName={first ? "text-2xl" : "text-xl"}
                />
                <h3
                  className={cn(
                    "mt-3 font-heading text-lg font-semibold leading-tight tracking-[-0.035em] sm:text-xl",
                    third ? "text-foreground" : "text-forest",
                  )}
                >
                  {leader.profile.displayName}
                </h3>
                <p
                  className={cn(
                    "mt-1 text-[0.68rem]",
                    third ? "text-muted-foreground" : "text-forest/75",
                  )}
                >
                  {pluralize(leader.publishedTemplates, "published route")}
                </p>
              </div>

              <div
                className={cn(
                  "mt-5 grid grid-cols-3 gap-1 border-t pt-3 text-center",
                  third ? "border-border" : "border-forest/10",
                )}
              >
                <div>
                  <p
                    className={cn(
                      "display tabular-nums leading-none",
                      third ? "text-foreground" : "text-forest",
                      first ? "text-[1.9rem]" : "text-2xl",
                    )}
                  >
                    {leader.uses}
                  </p>
                  <p
                    className={cn(
                      "mt-1 text-[0.52rem] font-bold uppercase tracking-[0.12em]",
                      third ? "text-muted-foreground" : "text-forest/75",
                    )}
                  >
                    uses
                  </p>
                </div>
                <div>
                  <p
                    className={cn(
                      "display tabular-nums text-2xl leading-none",
                      third ? "text-foreground" : "text-forest",
                    )}
                  >
                    {leader.publishedTemplates}
                  </p>
                  <p
                    className={cn(
                      "mt-1 text-[0.52rem] font-bold uppercase tracking-[0.12em]",
                      third ? "text-muted-foreground" : "text-forest/75",
                    )}
                  >
                    routes
                  </p>
                </div>
                <div>
                  <p
                    className={cn(
                      "display tabular-nums text-2xl leading-none",
                      third ? "text-foreground" : "text-forest",
                    )}
                  >
                    {leader.likes}
                  </p>
                  <p
                    className={cn(
                      "mt-1 text-[0.52rem] font-bold uppercase tracking-[0.12em]",
                      third ? "text-muted-foreground" : "text-forest/75",
                    )}
                  >
                    likes
                  </p>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
