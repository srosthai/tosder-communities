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
import { DestinationBento } from "@/components/home/destination-bento";
import { CommunityTemplates } from "@/components/home/community-templates";
import { TravelSteps } from "@/components/home/travel-steps";
import { PlanByStyle } from "@/components/home/plan-by-style";
import { RouteIdeas } from "@/components/home/route-ideas";
import { HomeCta } from "@/components/home/home-cta";
import { HomeHeroSection, MobileProvinceMap } from "@/components/home/home-hero-section";
import { MobileAppHome } from "@/components/home/mobile-app-home";
import { MobileRoutes } from "@/components/home/mobile-routes";
import { getCambodiaMapShapes } from "@/lib/geography/project-cambodia";
import { getViewerId } from "@/lib/auth";
import {
  getDestinations,
  getHeroProvinces,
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
  const [destinations, trending, latest, leaders, stats, provinces, heroProvinces] = await Promise.all([
    getDestinations({}),
    getPublishedTemplates({ sort: "trending", limit: 6 }, viewerId),
    getPublishedTemplates({ sort: "latest", limit: 12 }, viewerId),
    getLeaderboard("monthly", 4),
    getPublicStats(),
    getProvinces(),
    getHeroProvinces(),
  ]);
  const mapShapes = getCambodiaMapShapes();

  const destinationBySlug = new Map(destinations.map((item) => [item.slug, item]));
  const ordered = bentoOrder.flatMap((slug) => {
    const destination = destinationBySlug.get(slug);
    return destination ? [destination] : [];
  });
  const bento = [
    ...ordered,
    ...destinations.filter((item) => !bentoOrder.includes(item.slug)),
  ].slice(0, 6);

  const featuredTemplate = trending[0];
  const compactTemplates = trending.slice(1, 4);
  const popular = trending.slice(0, 4);
  const popularIds = new Set(popular.map((template) => template.id));
  const otherRoutes = latest.filter((template) => !popularIds.has(template.id));
  const suggested = (otherRoutes.length ? otherRoutes : latest).slice(0, 4);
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

  const savedHref = viewerId
    ? "/my-trips?tab=saved"
    : `/sign-in?redirect_url=${encodeURIComponent("/my-trips?tab=saved")}`;

  return (
    <HomeMotion>
      <MobileAppHome
        featured={featuredTemplate}
        destinations={bento}
        provinces={heroProvinces}
        createHref={createHref}
        savedHref={savedHref}
      />
      <div className="hidden lg:block">
      <HeroMotion>
        <HomeHeroSection shapes={mapShapes} provinces={heroProvinces} searchProvinces={provinces}>
            <div className="relative z-10 max-w-[40rem]">
              <p
                data-hero-eyebrow
                className="hidden flex-wrap items-center gap-3 text-[0.66rem] font-bold uppercase tracking-[0.22em] text-foreground/70 lg:flex dark:text-cream/80"
              >
                <span className="flex size-7 items-center justify-center rounded-full bg-lime text-forest">
                  <Compass className="size-3.5" aria-hidden />
                </span>
                Discover Cambodia
                <span aria-hidden className="hidden h-px w-10 bg-foreground/20 sm:block dark:bg-cream/25" />
                <span className="font-khmer text-xs font-medium normal-case tracking-normal text-foreground/60 dark:text-cream/70">
                  រីករាយក្នុងការធ្វើដំណើរកំសាន្ត
                </span>
              </p>

              <h1 className="display text-[clamp(2.4rem,11.5vw,3rem)] text-foreground lg:mt-7 lg:text-[clamp(3.5rem,6vw,5.6rem)] dark:text-cream">
                <span data-hero-line className="block">
                  Cambodia
                </span>
                <span data-hero-line className="block">
                  is made to be
                </span>
                <span data-hero-line className="relative block w-fit">
                  <span className="text-outline dark:text-outline-light">Explored.</span>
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
                className="mt-6 max-w-lg text-base leading-7 text-foreground/70 sm:text-[1.05rem] sm:leading-8 dark:text-cream/70"
              >
                Find places, follow community travel plans, and create your own
                route across Cambodia.
              </p>

              <div
                data-hero-actions
                className="mt-5 flex w-full items-center justify-between gap-3 lg:mt-7 lg:w-auto lg:justify-start"
              >
                <Link
                  href="/explore"
                  data-hero-primary
                  className="group inline-flex h-12 shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-lime pl-5 pr-2 text-sm font-semibold text-forest transition-colors duration-200 hover:bg-lime-deep sm:pl-6"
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
                  className="group order-first inline-flex h-12 shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-foreground/20 px-4 text-sm font-semibold text-foreground transition-colors duration-200 hover:bg-muted sm:px-5 lg:order-none dark:border-cream/25 dark:text-cream dark:hover:border-cream/40 dark:hover:bg-cream/10"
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
                className="mt-9 flex flex-wrap items-center gap-4 border-t border-foreground/10 pt-6 dark:border-cream/15"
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
                  <p className="font-heading nums text-sm font-semibold text-foreground dark:text-cream">
                    {travelerLabel}
                  </p>
                  <p className="mt-1 text-xs leading-5 text-foreground/70 dark:text-cream/70">
                    Real places, real routes, shared by the community.
                  </p>
                </div>
              </div>
            </div>
          </HomeHeroSection>
      </HeroMotion>
      </div>

      <MobileProvinceMap shapes={mapShapes} provinces={heroProvinces} />
      <MobileRoutes popular={popular} suggested={suggested} />

      <div className="hidden lg:block">
      <DestinationBento destinations={bento} />

      <CommunityTemplates
        featured={featuredTemplate}
        compact={compactTemplates}
      />

      <TravelSteps />

      <PlanByStyle routeCount={stats.templates} />

      <RouteIdeas />

      <HomeCta createHref={createHref} signedIn={Boolean(viewerId)} />
      </div>
    </HomeMotion>
  );
}
