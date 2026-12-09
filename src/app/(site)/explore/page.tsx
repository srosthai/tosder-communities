import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, MapPinned } from "lucide-react";
import { DestinationFilters } from "@/components/shared/filter-bars";
import { DestinationCard } from "@/components/shared/cards";
import { EmptyState } from "@/components/shared/ui";
import { getDestinations, getProvinces } from "@/db/queries";
import { TRAVEL_CATEGORIES, type TravelCategory } from "@/lib/types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Explore destinations",
  description:
    "Discover Cambodia by destination, province, and travel category. Find the places that should shape your next route.",
};

export const dynamic = "force-dynamic";

function parseCategory(value: string | undefined): TravelCategory | undefined {
  return TRAVEL_CATEGORIES.includes(value as TravelCategory)
    ? (value as TravelCategory)
    : undefined;
}

export default async function ExplorePage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const search = typeof params.q === "string" ? params.q : "";
  const province = typeof params.province === "string" ? params.province : "";
  const category = parseCategory(
    typeof params.category === "string" ? params.category : undefined,
  );
  const [destinationRows, provinces] = await Promise.all([
    getDestinations({ search, province, category }),
    getProvinces(),
  ]);
  const destinations = [...destinationRows].sort((a, b) => {
    if (b.templateCount !== a.templateCount) return b.templateCount - a.templateCount;
    return a.name.localeCompare(b.name);
  });
  const featureFirst = destinations.length >= 5;
  const tileDesktopSpan = featureFirst
    ? (4 - ((destinations.length + 3) % 4)) % 4 || 4
    : (4 - (destinations.length % 4)) % 4 || 4;
  const tileMobileSpan = featureFirst
    ? destinations.length % 2 === 0
      ? 1
      : 2
    : destinations.length % 2 === 0
      ? 2
      : 1;
  const tileDesktopClass =
    tileDesktopSpan === 4
      ? "lg:col-span-4"
      : tileDesktopSpan === 3
        ? "lg:col-span-3"
        : tileDesktopSpan === 2
          ? "lg:col-span-2"
          : "lg:col-span-1";
  const tileMobileClass = tileMobileSpan === 2 ? "sm:col-span-2" : "";

  return (
    <div>
      <section className="relative overflow-hidden bg-background sm:border-b sm:border-border sm:bg-secondary">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-20 top-0 hidden size-80 rounded-full bg-lime/40 blur-3xl sm:block"
        />
        <div className="relative mx-auto w-full max-w-[1320px] px-5 pb-5 pt-4 sm:px-8 sm:pb-20 sm:pt-10">
          <nav aria-label="Breadcrumb" className="hidden items-center gap-2 text-xs text-foreground/70 sm:flex">
            <Link href="/" className="transition-colors hover:text-foreground">
              Home
            </Link>
            <span aria-hidden>/</span>
            <span className="text-foreground/75">Explore</span>
          </nav>

          <div className="mt-5 grid gap-8 sm:mt-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
            <div>
              <p className="mb-2 inline-flex items-center gap-2 text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground sm:mb-4 sm:text-[0.65rem] sm:font-bold sm:tracking-[0.18em] sm:text-travel-deep">
                <span className="size-1.5 rounded-full bg-lime" aria-hidden />
                <span className="sm:hidden">Find your next stop</span>
                <span className="hidden sm:inline">The atlas · Cambodia</span>
              </p>
              <h1 className="font-heading text-[1.85rem] font-bold tracking-[-0.045em] text-foreground sm:text-[clamp(3.1rem,6.8vw,6.6rem)] sm:uppercase sm:leading-[0.86] sm:tracking-[-0.06em]">
                <span className="sm:hidden">Explore</span>
                <span className="hidden sm:inline">Start with a <span className="text-outline">province.</span></span>
              </h1>
              <p className="mt-3 hidden max-w-xl text-sm leading-7 text-foreground/70 sm:mt-5 sm:block sm:text-base sm:leading-8">
                All 25 provinces, with their real outlines. Pick one, then find a route that passes through it.
              </p>
            </div>

            <div className="hidden items-end gap-3 sm:flex lg:justify-end">
              <div className="rounded-[1.75rem] bg-lime p-5 text-forest">
                <p className="display nums text-5xl sm:text-6xl">
                  {String(destinations.length).padStart(2, "0")}
                </p>
                <p className="mt-2 text-[0.6rem] font-bold uppercase tracking-[0.16em] text-forest/80">
                  provinces
                </p>
              </div>
              <div className="hidden max-w-[11rem] pb-1 sm:block">
                <p className="font-khmer text-lg text-foreground/70">រីករាយក្នុងការធ្វើដំណើរកំសាន្ត</p>
                <p className="mt-2 text-xs leading-5 text-foreground/70">
                  Pick a place. Find the route. Make it yours.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto w-full max-w-[1320px] px-5 pb-20 sm:px-8">
        <div className="relative z-10 mt-4 sm:-mt-7">
          <DestinationFilters
            provinces={provinces}
            initial={{ q: search, province, category: category ?? "" }}
          />
        </div>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <p className="text-sm text-muted-foreground">
            <span className="font-heading nums text-2xl font-bold tracking-[-0.05em] text-foreground">
              {String(destinations.length).padStart(2, "0")}
            </span>{" "}
            {destinations.length === 1 ? "destination" : "destinations"}
            {province ? ` in ${province}` : ""}
            {category ? ` · ${category}` : ""}
          </p>
          <Link
            href="/templates"
            className="group inline-flex w-fit items-center gap-2 text-sm font-semibold text-foreground transition-colors hover:text-travel-deep"
          >
            Browse all templates
            <span className="flex size-7 items-center justify-center rounded-full bg-primary text-primary-foreground transition-transform group-hover:rotate-45">
              <ArrowUpRight className="size-3.5" />
            </span>
          </Link>
        </div>

        {destinations.length > 0 ? (
          <>
          <div className="mt-5 divide-y divide-border sm:hidden">
            {destinations.map((destination) => (
              <Link key={destination.slug} href={`/destinations/${destination.slug}`} className="flex min-h-28 items-center gap-3 py-3">
                <span className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-muted">
                  <Image src={destination.coverImageUrl} alt="" fill sizes="80px" unoptimized={destination.coverImageUrl.startsWith("/api/media/")} className="object-cover" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-xs text-muted-foreground">{destination.category}</span>
                  <span className="mt-1 block truncate font-heading text-base font-semibold">{destination.name}</span>
                  <span className="mt-1 block text-xs text-muted-foreground">{destination.province} · {destination.templateCount} routes</span>
                </span>
                <ArrowUpRight aria-hidden className="size-5 shrink-0 text-muted-foreground" />
              </Link>
            ))}
          </div>
          <div data-explore-grid className="mt-5 hidden grid-cols-1 gap-3 sm:grid sm:auto-rows-[230px] sm:grid-cols-2 sm:gap-4 lg:auto-rows-[260px] lg:grid-cols-4 lg:gap-5">
            {destinations.map((destination, index) => (
              <DestinationCard
                key={destination.slug}
                destination={destination}
                size={index === 0 && featureFirst ? "feature" : "default"}
                priority={index === 0}
                index={index}
                className={cn(
                  "h-[188px] aspect-auto sm:h-full",
                  index === 0 && featureFirst && "h-[280px] sm:col-span-2 sm:row-span-2",
                )}
              />
            ))}

            <Link
              href="/templates"
              className={cn(
                "group relative flex h-[168px] flex-col justify-between overflow-hidden rounded-2xl bg-lavender p-5 text-forest sm:h-full lg:p-6",
                tileDesktopSpan >= 2 && "lg:flex-row lg:items-end lg:gap-6",
                tileMobileClass,
                tileDesktopClass,
              )}
            >
              <span
                aria-hidden
                className="pointer-events-none absolute -bottom-20 -right-16 size-56 rounded-full border-[24px] border-forest/10"
              />
              <div className="relative">
                <span className="text-[0.62rem] font-bold uppercase tracking-[0.16em] text-forest/80">
                  The route library
                </span>
                <div className="mt-4">
                  <p className="display text-[clamp(1.7rem,2.6vw,2.4rem)] leading-[0.92]">
                    Find
                    <br />a route.
                  </p>
                  <p className="mt-2 max-w-xs text-xs leading-5 text-forest/80">
                    Community itineraries with real days, stops, and budgets.
                  </p>
                </div>
              </div>
              <span className="arrow-orb relative flex size-10 shrink-0 items-center justify-center rounded-full bg-forest text-lavender">
                <ArrowUpRight className="size-4" />
              </span>
            </Link>
          </div>
          </>
        ) : (
          <div className="mt-5">
            <EmptyState
              icon={<MapPinned className="size-7" />}
              title="No destinations match that search"
              description="Try a broader province, a different category, or clear the search to see the whole country."
              actionHref="/explore"
              actionLabel="Clear filters"
            />
          </div>
        )}
      </div>
    </div>
  );
}
