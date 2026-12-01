import Link from "next/link";
import { Info, Trophy } from "lucide-react";
import { CommunityHeroCollage } from "@/components/community/community-hero-collage";
import { RankingPeriodPills } from "@/components/community/ranking-period-pills";

export function CommunityHero({
  scope,
  monthLabel,
}: {
  scope: "monthly" | "all-time";
  monthLabel: string;
}) {
  return (
    <section className="relative isolate overflow-hidden border-b border-border bg-secondary">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 top-8 hidden size-72 rounded-full bg-lime/25 sm:block"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -left-28 bottom-0 size-64 rounded-full bg-lavender/40"
      />

      <div className="relative mx-auto w-full max-w-[1440px] px-5 pb-12 pt-7 sm:px-8 sm:pb-16 sm:pt-9 lg:pb-20">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 text-xs text-foreground/70"
        >
          <Link
            href="/"
            className="inline-flex min-h-9 items-center transition-colors hover:text-foreground"
          >
            Home
          </Link>
          <span aria-hidden>/</span>
          <span className="text-foreground/75">Community</span>
        </nav>

        <div className="mt-5 grid gap-10 lg:grid-cols-[1.04fr_0.96fr] lg:items-center lg:gap-8">
          <div className="relative z-10 max-w-3xl">
            <p className="inline-flex items-center gap-2 rounded-full bg-forest px-3.5 py-2 text-[0.62rem] font-bold uppercase tracking-[0.16em] text-lime">
              <Trophy className="size-3.5" aria-hidden />
              The community board
            </p>

            <h1 className="display mt-5 text-[clamp(2.85rem,6vw,6.25rem)] text-foreground">
              Routes{" "}
              <br />
              people{" "}
              <br />
              actually{" "}
              <span className="relative inline-block italic">
                <span className="relative z-10">use.</span>
                <svg
                  aria-hidden
                  viewBox="0 0 250 110"
                  fill="none"
                  className="absolute -bottom-[0.2em] -left-[0.16em] z-0 h-[1.22em] w-[2.7em] text-lime-deep"
                >
                  <path
                    d="M22 60c6-24 52-42 108-40 48 2 91 17 92 38 1 20-42 36-101 37-55 1-102-12-104-31-1-9 7-17 20-23"
                    stroke="currentColor"
                    strokeWidth="5"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h1>

            <p className="mt-6 max-w-lg text-sm leading-7 text-foreground/70 sm:text-base sm:leading-8">
              The travelers behind the routes worth borrowing. Ranked by
              qualified template uses — a signed-in traveler copying a published
              plan into their own trip.
            </p>

            <div className="mt-7">
              <RankingPeriodPills scope={scope} monthLabel={monthLabel} />
            </div>

            <p className="mt-4 inline-flex max-w-full items-start gap-2 rounded-2xl border border-border bg-card/60 px-3.5 py-2.5 text-[0.7rem] leading-5 text-foreground/70">
              <Info className="mt-0.5 size-3.5 shrink-0 text-travel-deep" aria-hidden />
              Seeded engagement in this MVP is demonstration data.
            </p>
          </div>

          <CommunityHeroCollage />
        </div>
      </div>
    </section>
  );
}
