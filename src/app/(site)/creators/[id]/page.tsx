import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  CalendarDays,
  MapPin,
  Trophy,
} from "lucide-react";
import { TemplateCard } from "@/components/shared/cards";
import { EmptyState, SectionHeading } from "@/components/shared/ui";
import { getCreatorProfile, getLeaderboard } from "@/db/queries";
import { getOptionalProfile } from "@/lib/auth";
import { formatDate, pluralize } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const creator = await getCreatorProfile(id);
  if (!creator) return { title: "Creator not found" };
  return {
    title: creator.profile.displayName,
    description:
      creator.profile.bio ||
      `Cambodia travel templates by ${creator.profile.displayName}.`,
  };
}

export default async function CreatorPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const viewer = await getOptionalProfile();
  const creator = await getCreatorProfile(id, viewer?.id);
  if (!creator) notFound();

  const leaders = await getLeaderboard("monthly", 50);
  const rank = leaders.find((item) => item.profile.id === creator.profile.id)?.rank;
  const isOwner = viewer?.id === creator.profile.id;

  return (
    <div>
      <section className="relative overflow-hidden border-b border-border bg-secondary">
        <div
          aria-hidden
          className="pointer-events-none absolute -left-24 top-10 size-72 rounded-full bg-lavender/40 blur-3xl"
        />
        <div className="relative mx-auto w-full max-w-[1320px] px-5 pb-14 pt-8 sm:px-8 sm:pb-20 sm:pt-10">
          <Link
            href="/leaderboard"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground/70 transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-3.5" />
            Community leaderboard
          </Link>

          <div className="mt-8 grid gap-10 lg:grid-cols-[0.82fr_1.18fr] lg:items-center lg:gap-14">
            <div className="relative mx-auto w-full max-w-[240px] sm:max-w-[360px]">
              <div className="relative aspect-square -rotate-2 overflow-hidden rounded-[2rem] border-[6px] border-card bg-muted shadow-float sm:rounded-[2.5rem] sm:border-[8px]">
                {creator.profile.avatarUrl ? (
                  <Image
                    src={creator.profile.avatarUrl}
                    alt=""
                    fill
                    priority
                    sizes="(max-width: 1024px) 70vw, 30vw"
                    className="object-cover"
                  />
                ) : (
                  <span className="flex size-full items-center justify-center font-heading text-7xl font-bold text-foreground">
                    {creator.profile.displayName.slice(0, 1)}
                  </span>
                )}
              </div>
              {rank && (
                <div className="absolute -bottom-5 -right-4 flex items-center gap-2 rounded-2xl bg-lime px-4 py-3 text-forest shadow-float">
                  <Trophy className="size-4" />
                  <span className="font-heading text-sm font-bold">#{rank} this month</span>
                </div>
              )}
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-forest px-3 py-1.5 text-[0.62rem] font-bold uppercase tracking-[0.12em] text-lime">
                  Community creator
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-[0.68rem] font-medium text-foreground/70">
                  <CalendarDays className="size-3 text-travel-deep" />
                  Joined {formatDate(creator.profile.createdAt)}
                </span>
                {isOwner && (
                  <Link
                    href="/dashboard"
                    className="inline-flex h-8 items-center rounded-full border border-border bg-card px-3 text-[0.68rem] font-medium text-foreground transition-colors hover:border-foreground/30"
                  >
                    Open dashboard
                  </Link>
                )}
              </div>

              <h1 className="display mt-5 text-[clamp(2.6rem,5.4vw,5rem)] text-foreground">
                {creator.profile.displayName}
              </h1>
              <p className="mt-4 max-w-xl text-sm leading-7 text-foreground/70 sm:text-base sm:leading-8">
                {creator.profile.bio ||
                  "A TosDer traveler sharing routes from the road."}
              </p>
              <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-foreground/70">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="size-3.5 text-travel-deep" />
                  Cambodia-based routes
                </span>
                <span className="inline-flex items-center gap-1">
                  <Trophy className="size-3.5 text-travel-deep" />
                  Ranked by qualified uses
                </span>
              </p>

              <dl className="mt-7 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {[
                  { label: "templates", value: creator.templates.length },
                  { label: "qualified uses", value: creator.totalUses },
                  { label: "likes", value: creator.totalLikes },
                  { label: "saves", value: creator.totalSaves },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="rounded-2xl border border-border bg-card px-4 py-3"
                  >
                    <dt className="display nums text-2xl text-foreground">{item.value}</dt>
                    <dd className="mt-1 text-[0.58rem] font-bold uppercase tracking-[0.12em] text-foreground/70">
                      {item.label}
                    </dd>
                  </div>
                ))}
              </dl>

              <div className="mt-6 flex flex-wrap gap-2.5">
                <Link
                  href="/templates"
                  className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
                >
                  Explore all routes
                  <ArrowUpRight className="size-4" />
                </Link>
                <Link
                  href="/leaderboard"
                  className="inline-flex h-11 items-center rounded-full border border-border px-5 text-sm font-semibold text-foreground transition-colors hover:border-foreground/30 hover:bg-muted"
                >
                  See the leaderboard
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1320px] px-5 py-14 sm:px-8 sm:py-20">
        <SectionHeading
          eyebrow="Published routes"
          title="Trips from this creator."
          description={`${pluralize(creator.templates.length, "route")} shared with the TosDer community.`}
          href="/templates"
          linkLabel="All templates"
        />

        {creator.templates.length > 0 ? (
          <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {creator.templates.map((template) => (
              <TemplateCard key={template.id} template={template} />
            ))}
          </div>
        ) : (
          <div className="mt-7">
            <EmptyState
              icon={<MapPin className="size-7" />}
              title="No published routes yet"
              description="This creator has not published a route. Check back after their next trip."
              actionHref="/templates"
              actionLabel="Browse other templates"
            />
          </div>
        )}
      </section>
    </div>
  );
}
