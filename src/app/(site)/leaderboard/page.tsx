import type { Metadata } from "next";
import { Compass, Trophy } from "lucide-react";
import { CommunityHero } from "@/components/community/community-hero";
import { CommunityPodium } from "@/components/community/community-podium";
import { CommunityStats } from "@/components/community/community-stats";
import { CreatorLeaderboard } from "@/components/community/creator-leaderboard";
import { MostUsedTemplates } from "@/components/community/most-used-templates";
import { RankingExplainer } from "@/components/community/ranking-explainer";
import { EmptyState } from "@/components/shared/ui";
import { getMostUsedTemplatesForScope } from "@/db/community-queries";
import { getLeaderboard, getPublicStats } from "@/db/queries";
import { getSiteSettings } from "@/lib/settings";
import { rankingMonth } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Community",
  description:
    "Meet the TosDer travelers whose published routes are copied and used most. Real qualified uses, ranked monthly and all-time.",
};

export const dynamic = "force-dynamic";

function monthLabel() {
  const month = rankingMonth();
  const [year, value] = month.split("-").map(Number);
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "Asia/Phnom_Penh",
  }).format(new Date(Date.UTC(year, value - 1, 1, 12)));
}

export default async function LeaderboardPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const scope = params.scope === "all-time" ? "all-time" : "monthly";
  const month = monthLabel();
  const settings = await getSiteSettings();

  if (!settings.rankingsEnabled) {
    return (
      <div>
        <section className="border-b border-border bg-secondary">
          <div className="mx-auto w-full max-w-[1440px] px-5 py-14 sm:px-8 sm:py-20">
            <p className="inline-flex items-center gap-2 rounded-full bg-forest px-3.5 py-2 text-[0.62rem] font-bold uppercase tracking-[0.16em] text-lime">
              <Trophy className="size-3.5" aria-hidden />
              Community board
            </p>
            <h1 className="display mt-5 text-[clamp(2.7rem,5.6vw,5.2rem)] text-foreground">
              Rankings are{" "}
              <br />
              <span className="text-outline">paused.</span>
            </h1>
            <p className="mt-5 max-w-xl text-sm leading-7 text-foreground/70 sm:text-base sm:leading-8">
              Rankings are temporarily hidden while TosDer reviews community
              activity. You can still explore destinations and templates.
            </p>
          </div>
        </section>

        <div className="mx-auto w-full max-w-[1440px] px-5 py-10 sm:px-8 sm:py-12">
          <EmptyState
            icon={<Trophy className="size-7" />}
            title="Rankings are paused"
            description="You can still explore destinations and templates. Rankings will return when community activity is back on."
            actionHref="/templates"
            actionLabel="Browse templates"
          />
        </div>
      </div>
    );
  }

  const [leaders, mostUsed, stats] = await Promise.all([
    getLeaderboard(scope, 100),
    getMostUsedTemplatesForScope(scope, 4),
    getPublicStats(),
  ]);

  const qualifiedUses = leaders.reduce((sum, leader) => sum + leader.uses, 0);
  const rest = leaders.slice(3);

  return (
    <div>
      <CommunityHero scope={scope} monthLabel={month} />

      <div className="mx-auto w-full max-w-[1440px] px-5 pb-16 pt-8 sm:px-8 sm:pb-20 sm:pt-10">
        <div className="grid gap-6 lg:grid-cols-[1.85fr_1fr] lg:gap-8">
          <div className="min-w-0 space-y-7 sm:space-y-8">
            {leaders.length === 0 ? (
              <EmptyState
                icon={<Compass className="size-7" />}
                title="Every adventure starts somewhere."
                description={
                  scope === "monthly"
                    ? "Nobody has copied a published template this month yet. Be the first to share a route, or browse the atlas for your next trip."
                    : "No qualified template uses have been recorded yet. Be the first to share a route, or browse the atlas for your next trip."
                }
                actionHref="/templates/create"
                actionLabel="Create a template"
              />
            ) : (
              <>
                <CommunityPodium
                  leaders={leaders}
                  scope={scope}
                  monthLabel={month}
                />
                <CreatorLeaderboard
                  leaders={rest}
                  scope={scope}
                  monthLabel={month}
                />
              </>
            )}
            <RankingExplainer />
          </div>

          <aside className="min-w-0 space-y-4">
            <CommunityStats
              travelers={stats.creators}
              templates={stats.templates}
              uses={qualifiedUses}
              scope={scope}
              monthLabel={month}
            />
            <MostUsedTemplates
              templates={mostUsed}
              scope={scope}
              monthLabel={month}
            />
          </aside>
        </div>
      </div>
    </div>
  );
}
