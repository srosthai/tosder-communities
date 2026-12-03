import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  Compass,
  MapPin,
  Plus,
  Sparkles,
} from "lucide-react";
import { HeroMotion } from "@/components/home/hero-motion";
import { HomeMotion } from "@/components/home/home-motion";
import { HomeSearch } from "@/components/home/home-search";
import { DestinationBento } from "@/components/home/destination-bento";
import { CommunityTemplates } from "@/components/home/community-templates";
import { TravelSteps } from "@/components/home/travel-steps";
import { PlanByStyle } from "@/components/home/plan-by-style";
import { RouteIdeas } from "@/components/home/route-ideas";
import { HomeCta } from "@/components/home/home-cta";
import { HOME_IMAGES } from "@/components/home/home-assets";
import { getViewerId } from "@/lib/auth";
import {
  getDestinations,
  getLeaderboard,
  getProvinces,
  getPublicStats,
  getPublishedTemplates,
} from "@/db/queries";

export const dynamic = "force-dynamic";

const bentoOrder = [
  "siem-reap",
  "preah-sihanouk",
  "phnom-penh",
  "kep",
  "kampot",
  "mondulkiri",
];

export default async function HomePage() {
  const viewerId = await getViewerId();
  const [destinations, trending, leaders, stats, provinces] = await Promise.all([
    getDestinations({}),
    getPublishedTemplates({ sort: "trending", limit: 6 }, viewerId),
    getLeaderboard("monthly", 4),
    getPublicStats(),
    getProvinces(),
  ]);

  const destinationBySlug = new Map(destinations.map((item) => [item.slug, item]));
  const ordered = bentoOrder.flatMap((slug) => {
    const destination = destinationBySlug.get(slug);
    return destination ? [destination] : [];
  });
  const bento = [
    ...ordered,
    ...destinations.filter((item) => !bentoOrder.includes(item.slug)),
  ].slice(0, 6);

  const heroAngkor = destinationBySlug.get("siem-reap");
  const heroKohRong = destinationBySlug.get("preah-sihanouk");
  const heroPalace = destinationBySlug.get("phnom-penh");

  const featuredTemplate = trending[0];
  const compactTemplates = trending.slice(1, 4);
  const createHref = viewerId
    ? "/templates/create"
    : `/sign-in?redirect_url=${encodeURIComponent("/templates/create")}`;

  const travelerCount = stats.creators;
  const travelerLabel =
    travelerCount === 0
      ? "Be the first traveler on TosDer"
      : `${String(travelerCount).padStart(2, "0")} ${
          travelerCount === 1 ? "traveler" : "travelers"
        } exploring with TosDer`;

  return (
    <HomeMotion>
      <HeroMotion>
        <section className="relative isolate overflow-hidden bg-forest pb-24 pt-8 text-cream sm:pt-10 lg:pb-28 lg:pt-12">
          <div className="relative mx-auto grid w-full max-w-[1320px] gap-12 px-5 sm:px-8 lg:grid-cols-[1.02fr_0.98fr] lg:items-center lg:gap-8">
            <div className="relative z-10 max-w-[40rem]">
              <p
                data-hero-eyebrow
                className="flex flex-wrap items-center gap-3 text-[0.66rem] font-bold uppercase tracking-[0.22em] text-cream/80"
              >
                <span className="flex size-7 items-center justify-center rounded-full bg-lime text-forest">
                  <Compass className="size-3.5" aria-hidden />
                </span>
                Discover Cambodia
                <span aria-hidden className="hidden h-px w-10 bg-cream/25 sm:block" />
                <span className="font-khmer text-xs font-medium normal-case tracking-normal text-cream/70">
                  រីករាយក្នុងការធ្វើដំណើរកំសាន្ត
                </span>
              </p>

              <h1 className="display mt-7 text-[clamp(2.4rem,11.5vw,3rem)] text-cream lg:text-[clamp(3.5rem,6vw,5.6rem)]">
                <span data-hero-line className="block">
                  Cambodia
                </span>
                <span data-hero-line className="block">
                  is made to be
                </span>
                <span data-hero-line className="relative block w-fit">
                  <span className="text-outline-light">Explored.</span>
                  <svg
                    aria-hidden
                    viewBox="0 0 360 20"
                    preserveAspectRatio="none"
                    className="absolute -bottom-2 left-0 h-2.5 w-full text-lime sm:h-3"
                    fill="none"
                  >
                    <path
                      d="M4 13C64 4 122 17 190 9c46-5 92-4 164 3"
                      stroke="currentColor"
                      strokeWidth="7"
                      strokeLinecap="round"
                    />
                    <path
                      d="M18 18c90-5 186-2 326-5"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      opacity=".65"
                    />
                  </svg>
                </span>
              </h1>

              <p
                data-hero-copy
                className="mt-6 max-w-lg text-base leading-7 text-cream/70 sm:text-[1.05rem] sm:leading-8"
              >
                Find places, follow community travel plans, and create your own
                route across Cambodia.
              </p>

              <div
                data-hero-actions
                className="mt-7 flex flex-wrap items-center gap-2.5"
              >
                <Link
                  href="/explore"
                  data-hero-primary
                  className="group inline-flex h-12 items-center gap-2 rounded-full bg-lime pl-6 pr-2 text-sm font-semibold text-forest transition-colors duration-200 hover:bg-lime-deep"
                >
                  Start exploring
                  <span
                    data-hero-primary-arrow
                    aria-hidden
                    className="flex size-8 items-center justify-center rounded-full bg-forest text-lime"
                  >
                    <ArrowUpRight className="size-4" />
                  </span>
                </Link>
                <Link
                  href={createHref}
                  className="group inline-flex h-12 items-center gap-2 rounded-full border border-cream/25 px-5 text-sm font-semibold text-cream transition-colors duration-200 hover:border-cream/40 hover:bg-cream/10"
                >
                  <Plus
                    className="size-4 transition-transform duration-200 group-hover:rotate-90"
                    aria-hidden
                  />
                  Create a template
                </Link>
              </div>

              <div
                data-hero-social
                className="mt-9 flex flex-wrap items-center gap-4 border-t border-cream/15 pt-6"
              >
                {leaders.length > 0 ? (
                  <Link
                    href="/leaderboard"
                    aria-label="Meet the TosDer community"
                    className="flex min-h-11 items-center -space-x-3"
                  >
                    {leaders.map((leader) => (
                      <span
                        key={leader.profile.id}
                        className="relative size-10 overflow-hidden rounded-full border-[3px] border-white bg-mist shadow-sm"
                      >
                        {leader.profile.avatarUrl ? (
                          <Image
                            src={leader.profile.avatarUrl}
                            alt=""
                            fill
                            sizes="40px"
                            className="object-cover"
                          />
                        ) : (
                          <span className="flex size-full items-center justify-center text-[0.65rem] font-bold text-foreground">
                            {leader.profile.displayName.slice(0, 1)}
                          </span>
                        )}
                      </span>
                    ))}
                    <span
                      aria-hidden
                      className="relative flex size-10 items-center justify-center rounded-full border-[3px] border-white bg-lime text-forest shadow-sm"
                    >
                      <Sparkles className="size-3.5" />
                    </span>
                  </Link>
                ) : (
                  <span
                    aria-hidden
                    className="flex size-11 items-center justify-center rounded-full bg-lime text-forest"
                  >
                    <MapPin className="size-4" />
                  </span>
                )}

                <div>
                  <p className="font-heading nums text-sm font-semibold text-cream">
                    {travelerLabel}
                  </p>
                  <p className="mt-1 text-xs leading-5 text-cream/70">
                    Real places, real routes, shared by the community.
                  </p>
                </div>
              </div>
            </div>

            <div className="relative z-0 mx-auto w-full max-w-[400px] sm:max-w-[520px] lg:max-w-[560px]">
              <div
                aria-hidden
                className="absolute -right-4 top-6 size-[74%] rounded-[48%_52%_45%_55%/55%_45%_55%_45%] bg-lavender/25 blur-2xl"
              />
              <div
                aria-hidden
                className="absolute -left-6 bottom-10 size-24 rounded-full bg-lime/25 blur-3xl"
              />

              <svg
                aria-hidden
                viewBox="0 0 260 120"
                className="pointer-events-none absolute -left-10 top-[44%] hidden w-32 rotate-[-8deg] text-lime-deep sm:block"
                fill="none"
              >
                <path
                  d="M8 104C36 46 84 18 132 22c30 2 58 18 78 50"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeDasharray="1 9"
                />
                <path
                  d="m202 60 10 14-17 2"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>

              <div
                data-hero-visual
                className="relative aspect-[1/1.05] w-full"
              >
                <div className="absolute right-[1%] top-[3%] z-10 w-[78%] rotate-[2.2deg]">
                  <div
                    data-hero-photo
                    data-hero-parallax="angkor"
                    className="relative overflow-hidden rounded-[2.4rem_2.4rem_2.4rem_5.5rem] border-[7px] border-white bg-mist shadow-float"
                  >
                    <div className="relative aspect-[4/5]">
                      <Image
                        src={HOME_IMAGES.angkor}
                        alt="Angkor Wat's towers reflected in the moat beneath a pink sunset"
                        fill
                        priority
                        sizes="(max-width: 1024px) 78vw, 34vw"
                        className="object-cover"
                      />
                      <span
                        aria-hidden
                        className="absolute inset-0 bg-gradient-to-t from-forest/55 via-transparent to-transparent"
                      />
                    </div>
                  </div>

                  <div className="pointer-events-none absolute bottom-3 right-3 z-10 flex items-center gap-2 rounded-full bg-white/95 py-1.5 pl-1.5 pr-3 shadow-card backdrop-blur-sm">
                    <span className="flex size-8 items-center justify-center rounded-full bg-forest text-lime">
                      <MapPin className="size-3.5" aria-hidden />
                    </span>
                    <span>
                      <span className="block font-heading text-[0.72rem] font-semibold leading-tight text-forest">
                        {heroAngkor?.name ?? "Siem Reap"}
                      </span>
                      <span className="block text-[0.56rem] uppercase tracking-[0.13em] text-forest/70">
                        {heroAngkor?.region ?? "Northwest"}
                      </span>
                    </span>
                  </div>
                </div>

                <div className="absolute left-0 top-[4%] z-20 w-[33%] rotate-[-5deg]">
                  <div
                    data-hero-photo
                    data-hero-parallax="palace"
                    className="relative overflow-hidden rounded-[1.5rem] border-[6px] border-white bg-mist shadow-card"
                  >
                    <div className="relative aspect-[4/5]">
                      <Image
                        src={HOME_IMAGES.palace}
                        alt="The golden spires and yellow façade of the Royal Palace in Phnom Penh"
                        fill
                        sizes="(max-width: 1024px) 33vw, 14vw"
                        className="object-cover"
                      />
                    </div>
                  </div>
                  <div className="pointer-events-none absolute -bottom-3 left-2 z-10 rounded-full bg-white/95 px-2.5 py-1.5 text-[0.55rem] font-bold uppercase tracking-[0.1em] text-forest shadow-sm">
                    {heroPalace?.name ?? "Phnom Penh"}
                  </div>
                </div>

                <div className="absolute bottom-[1%] left-[1%] z-20 w-[38%] rotate-[3deg]">
                  <div
                    data-hero-photo
                    data-hero-parallax="beach"
                    className="relative overflow-hidden rounded-full border-[7px] border-white bg-mist shadow-float"
                  >
                    <div className="relative aspect-square">
                      <Image
                        src={HOME_IMAGES.beach}
                        alt="Palm trees leaning over the white sand and turquoise water at Koh Rong"
                        fill
                        sizes="(max-width: 1024px) 38vw, 16vw"
                        className="object-cover"
                      />
                      <span
                        aria-hidden
                        className="absolute inset-0 bg-gradient-to-t from-forest/35 via-transparent to-transparent"
                      />
                    </div>
                  </div>
                  <div className="pointer-events-none absolute bottom-2 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full bg-white/95 px-2.5 py-1.5 text-[0.55rem] font-bold uppercase tracking-[0.1em] text-forest shadow-sm">
                    <MapPin className="size-2.5 text-travel-deep" aria-hidden />
                    {heroKohRong?.name ?? "Preah Sihanouk"}
                  </div>
                </div>

                <div
                  aria-hidden
                  className="absolute right-[2%] top-[1%] z-20 flex size-11 rotate-[8deg] items-center justify-center rounded-full bg-lime text-forest shadow-card"
                >
                  <Sparkles className="size-4" />
                </div>

                <div className="pointer-events-none absolute left-[2%] top-[54%] z-30 hidden -rotate-3 rounded-2xl border border-cream/15 bg-forest/85 px-3.5 py-3 text-cream shadow-card backdrop-blur sm:block">
                  <p className="text-[0.52rem] font-bold uppercase tracking-[0.15em] text-cream/65">
                    The community atlas
                  </p>
                  <p className="mt-1 font-heading nums text-sm font-bold leading-none text-cream">
                    {String(stats.destinations).padStart(2, "0")} places
                    <span className="ml-1 text-[0.58rem] font-medium text-cream/60">
                      to start
                    </span>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <div
          data-hero-search
          className="relative z-20 mx-auto -mt-16 w-full max-w-[1240px] px-4 sm:-mt-20 sm:px-8"
        >
          <div className="rounded-[1.5rem] border border-border bg-card p-5 shadow-float sm:p-6">
            <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
              <h2
                id="home-search-title"
                className="font-heading text-lg font-semibold tracking-[-0.035em] text-foreground sm:text-xl"
              >
                Where to next?
              </h2>
              <p className="text-xs text-muted-foreground">
                Search the atlas by place, province, or mood.
              </p>
            </div>
            <HomeSearch provinces={provinces} />
          </div>
        </div>
      </HeroMotion>

      <DestinationBento destinations={bento} />

      <CommunityTemplates
        featured={featuredTemplate}
        compact={compactTemplates}
      />

      <TravelSteps />

      <PlanByStyle routeCount={stats.templates} />

      <RouteIdeas />

      <HomeCta createHref={createHref} signedIn={Boolean(viewerId)} />
    </HomeMotion>
  );
}
