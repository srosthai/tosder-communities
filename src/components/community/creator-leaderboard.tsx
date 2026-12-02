import Link from "next/link";
import { ArrowUpRight, Sparkles } from "lucide-react";
import type { LeaderboardCreator } from "@/db/queries";
import { pluralize } from "@/lib/utils";
import { CreatorAvatar } from "./creator-avatar";
import styles from "./community.module.css";

export function CreatorLeaderboard({
  leaders,
  scope,
  monthLabel,
}: {
  leaders: LeaderboardCreator[];
  scope: "monthly" | "all-time";
  monthLabel: string;
}) {
  return (
    <section
      aria-labelledby="creator-board-heading"
      className="overflow-hidden rounded-[1.75rem] border border-border bg-card"
    >
      <div className="flex flex-wrap items-end justify-between gap-3 px-4 pb-4 pt-5 sm:px-6">
        <div>
          <p className="text-[0.6rem] font-bold uppercase tracking-[0.16em] text-travel-deep">
            Qualified uses
          </p>
          <h2
            id="creator-board-heading"
            className="mt-1.5 font-heading text-[1.35rem] font-semibold tracking-[-0.04em] text-foreground"
          >
            Creator leaderboard
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            {scope === "monthly" ? monthLabel : "All time"} · starting at #4
          </p>
        </div>
        <span className="inline-flex h-8 items-center rounded-full bg-secondary px-3 text-[0.6rem] font-bold uppercase tracking-[0.12em] text-foreground/70">
          #4 and up
        </span>
      </div>

      <div className="hidden grid-cols-[3rem_minmax(0,1fr)_5.5rem_5.5rem_7rem] gap-3 border-y border-border bg-secondary px-6 py-2.5 text-[0.56rem] font-bold uppercase tracking-[0.12em] text-foreground/75 sm:grid">
        <span>Rank</span>
        <span>Creator</span>
        <span className="text-right">Templates</span>
        <span className="text-right">Likes</span>
        <span className="text-right">Qualified uses</span>
      </div>

      {leaders.length > 0 ? (
        <ul className="divide-y divide-border">
          {leaders.map((leader, index) => (
            <li key={leader.profile.id}>
              <Link
                href={`/creators/${leader.profile.id}`}
                style={{ animationDelay: `${index * 45}ms` }}
                className={`${styles.enter} group grid min-h-[68px] grid-cols-[2rem_minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 text-sm transition-colors duration-200 hover:bg-secondary focus-visible:outline-offset-[-2px] sm:grid-cols-[3rem_minmax(0,1fr)_5.5rem_5.5rem_7rem] sm:px-6`}
              >
                <span className="font-heading text-sm font-semibold tabular-nums text-foreground/65">
                  {String(leader.rank).padStart(2, "0")}
                </span>

                <span className="flex min-w-0 items-center gap-2.5">
                  <CreatorAvatar
                    name={leader.profile.displayName}
                    avatarUrl={leader.profile.avatarUrl}
                    sizes="40px"
                    className="size-9 sm:size-10"
                  />
                  <span className="min-w-0">
                    <span className="flex items-center gap-1.5">
                      <span className="truncate font-medium text-foreground">
                        {leader.profile.displayName}
                      </span>
                      <ArrowUpRight
                        aria-hidden
                        className="hidden size-3.5 shrink-0 text-foreground/50 opacity-0 transition-opacity duration-200 group-hover:opacity-100 sm:block"
                      />
                    </span>
                    <span className="mt-0.5 block text-[0.68rem] text-muted-foreground sm:hidden">
                      {pluralize(leader.publishedTemplates, "route")} ·{" "}
                      {pluralize(leader.likes, "like")}
                    </span>
                  </span>
                </span>

                <span className="hidden text-right tabular-nums text-muted-foreground sm:block">
                  {leader.publishedTemplates}
                </span>
                <span className="hidden text-right tabular-nums text-muted-foreground sm:block">
                  {leader.likes}
                </span>

                <span className="flex items-baseline justify-end gap-1.5 sm:block sm:text-right">
                  <span className="font-heading text-lg font-bold tabular-nums text-foreground">
                    {leader.uses}
                  </span>
                  <span className="text-[0.55rem] uppercase tracking-[0.1em] text-muted-foreground sm:hidden">
                    uses
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="flex items-start gap-3 border-t border-border bg-secondary/70 px-5 py-5 text-sm leading-6 text-foreground/70 sm:px-6">
          <Sparkles className="mt-0.5 size-4 shrink-0 text-travel-deep" aria-hidden />
          <p>
            {scope === "monthly"
              ? "The podium is the whole community this month."
              : "The podium is the whole community so far."}{" "}
            More creators will appear here as routes get used.
          </p>
        </div>
      )}
    </section>
  );
}
