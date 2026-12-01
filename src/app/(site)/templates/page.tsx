import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Compass, MapPin } from "lucide-react";
import { TemplateFilters } from "@/components/shared/filter-bars";
import { TemplatePosterCard } from "@/components/shared/cards";
import { TemplatesHero } from "@/components/templates/templates-hero";
import { getViewerId } from "@/lib/auth";
import {
  getProvinces,
  getPublicStats,
  getPublishedTemplates,
} from "@/db/queries";
import { TRAVEL_CATEGORIES, type TravelCategory } from "@/lib/types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Community travel templates",
  description:
    "Find ready-made Cambodia travel templates by province, category, duration, and budget. Copy a community route and make it yours.",
};

export const dynamic = "force-dynamic";

function parseCategory(value: string | undefined): TravelCategory | undefined {
  return TRAVEL_CATEGORIES.includes(value as TravelCategory)
    ? (value as TravelCategory)
    : undefined;
}

const sortValues = ["trending", "most-used", "most-liked", "latest"] as const;
type Sort = (typeof sortValues)[number];

function parseSort(value: string | undefined): Sort {
  return sortValues.includes(value as Sort) ? (value as Sort) : "trending";
}

const promoPhotos = [
  "/images/angkor-dawn.webp",
  "/images/koh-rong.webp",
  "/images/mondulkiri.webp",
];

export default async function TemplatesPage({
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
  const maxDays = Number(params.maxDays) || undefined;
  const maxBudget = Number(params.maxBudget) || undefined;
  const sort = parseSort(typeof params.sort === "string" ? params.sort : undefined);
  const viewerId = await getViewerId();

  const [templates, provinces, stats] = await Promise.all([
    getPublishedTemplates(
      { search, province, category, maxDays, maxBudget, sort, limit: 30 },
      viewerId,
    ),
    getProvinces(),
    getPublicStats(),
  ]);

  const featureFirst = templates.length >= 5;
  const tileDesktopSpan = featureFirst
    ? (4 - ((templates.length + 3) % 4)) % 4 || 4
    : (4 - (templates.length % 4)) % 4 || 4;
  const tileMobileSpan = featureFirst
    ? templates.length % 2 === 0
      ? 1
      : 2
    : templates.length % 2 === 0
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
  const tileMobileClass = tileMobileSpan === 2 ? "col-span-2" : "col-span-1";

  return (
    <div>
      <TemplatesHero templateCount={stats.templates} />

      <div className="mx-auto w-full max-w-[1320px] px-5 pb-20 sm:px-8">
        <div className="relative z-10 -mt-7">
          <TemplateFilters
            key={`${search}|${province}|${category ?? ""}|${maxDays ?? ""}|${maxBudget ?? ""}|${sort}`}
            provinces={provinces}
            initial={{
              q: search,
              province,
              category: category ?? "",
              maxDays: maxDays ? String(maxDays) : "",
              maxBudget: maxBudget ? String(maxBudget) : "",
              sort,
            }}
          />
        </div>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[0.65rem] font-bold uppercase tracking-[0.16em] text-travel-deep">
              The filtered atlas
            </p>
            <div className="mt-2 flex items-baseline gap-2.5">
              <span className="display nums text-3xl text-foreground">
                {String(templates.length).padStart(2, "0")}
              </span>
              <span className="text-sm font-semibold text-foreground">
                {templates.length === 1 ? "community itinerary" : "community itineraries"}
                {province ? ` in ${province}` : ""}
                {category ? ` · ${category}` : ""}
              </span>
            </div>
            <p className="mt-1 max-w-md text-xs leading-5 text-muted-foreground">
              Community itineraries with real days, budgets, and stops.
            </p>
          </div>
          <p className="hidden text-xs text-muted-foreground sm:block">
            Published routes only · budgets are estimates per person
          </p>
        </div>

        {templates.length > 0 ? (
          <div
            data-template-grid
            className="mt-5 grid auto-rows-[260px] grid-cols-2 gap-4 lg:grid-cols-4"
          >
            {templates.map((template, index) => (
              <TemplatePosterCard
                key={template.id}
                template={template}
                feature={index === 0 && featureFirst}
                className={cn(
                  "col-span-1 h-full",
                  index === 0 &&
                    featureFirst &&
                    "col-span-2 lg:col-span-2 lg:row-span-2",
                )}
              />
            ))}

            <Link
              href="/explore"
              className={cn(
                "group relative flex h-full flex-col justify-between overflow-hidden rounded-[1.75rem] bg-lavender p-5 text-forest transition-colors hover:bg-lavender/90 lg:p-6",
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
                  The templates atlas
                </span>

                <div className="mt-4 flex items-center gap-2">
                  <div className="flex -space-x-2.5">
                    {promoPhotos.map((photo) => (
                      <Image
                        key={photo}
                        src={photo}
                        alt=""
                        width={40}
                        height={40}
                        sizes="40px"
                        className="size-9 rounded-full border-2 border-white object-cover"
                      />
                    ))}
                  </div>
                  <span className="flex size-7 items-center justify-center rounded-full bg-lime text-forest">
                    <MapPin className="size-3.5" aria-hidden />
                  </span>
                </div>

                <div className="mt-4">
                  <p className="display text-[clamp(1.7rem,2.6vw,2.4rem)] leading-[0.92]">
                    Start with
                    <br />a <span className="text-outline-forest">place.</span>
                  </p>
                  <p className="mt-2 max-w-xs text-xs leading-5 text-forest/80">
                    Pick a destination, then find the route that fits.
                  </p>
                </div>
              </div>

              <span className="arrow-orb relative flex size-10 shrink-0 items-center justify-center rounded-full bg-forest text-lavender">
                <ArrowUpRight className="size-4" />
              </span>
            </Link>
          </div>
        ) : (
          <div className="mt-5 rounded-[2rem] border border-dashed border-border bg-secondary px-6 py-14 text-center">
            <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-lime text-forest">
              <Compass className="size-6" />
            </div>
            <h2 className="display mt-5 text-2xl text-foreground">No routes found.</h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
              Try a wider budget, a shorter trip, or a different place. The community
              is adding new routes all the time.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-2.5">
              <Link
                href="/templates"
                className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
              >
                Clear filters
              </Link>
              <Link
                href="/explore"
                className="inline-flex h-11 items-center gap-2 rounded-full border border-border bg-card px-5 text-sm font-semibold text-foreground transition-colors hover:border-foreground/40"
              >
                Explore destinations
                <ArrowUpRight className="size-4" />
              </Link>
            </div>
          </div>
        )}

        <div className="mt-12 grid gap-6 rounded-[2rem] border border-border bg-secondary p-6 dark:bg-card sm:grid-cols-[1fr_auto] sm:items-center sm:p-8">
          <div>
            <p className="text-[0.65rem] font-bold uppercase tracking-[0.16em] text-travel-deep">
              Your route
            </p>
            <h2 className="mt-2 font-heading text-2xl font-semibold tracking-[-0.04em] text-foreground sm:text-3xl">
              Have a route idea to share?
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
              Turn the trip you already know into a reusable plan. Add the days,
              costs, and details another traveler will thank you for.
            </p>
          </div>
          <Link
            href="/templates/create"
            className="group inline-flex h-12 w-fit items-center gap-2 rounded-full bg-primary pl-6 pr-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Create a template
            <span className="arrow-orb flex size-8 items-center justify-center rounded-full bg-lime text-forest">
              <ArrowUpRight className="size-4" />
            </span>
          </Link>
        </div>
      </div>
    </div>
  );
}
