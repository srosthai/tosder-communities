"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronRight, Images, ListTree, Map as MapIcon } from "lucide-react";
import type { TemplateCardData, TemplateDetailData } from "@/db/queries";
import type { ActivityStatus } from "@/lib/types";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { UseTemplateButton } from "@/features/templates/use-template-button";
import { routeDistanceKm } from "@/lib/geo";
import { cn, formatCurrency } from "@/lib/utils";
import { CreatorBar } from "./creator-bar";
import { GalleryPanel } from "./gallery-panel";
import { ItineraryPanel } from "./itinerary-panel";
import { MapPanel } from "./map-panel";
import { TemplateHero } from "./template-hero";
import { DetailSaveButton, TemplateSaveProvider } from "./template-save";
import {
  activityCountOf,
  buildGallery,
  buildStops,
  DETAIL_TABS,
  isDetailTab,
  type DetailTab,
} from "./types";

const tabIcons = {
  itinerary: ListTree,
  map: MapIcon,
  gallery: Images,
} satisfies Record<DetailTab, typeof ListTree>;

export function TemplateDetailView({
  template,
  days,
  related,
  initialTab,
  signedIn,
  isOwner,
  activityStatuses,
  viewerTrip,
}: {
  template: TemplateDetailData;
  days: TemplateDetailData["days"];
  related: TemplateCardData[];
  initialTab: DetailTab;
  signedIn: boolean;
  isOwner: boolean;
  activityStatuses?: Record<string, ActivityStatus> | null;
  viewerTrip?: {
    id: string;
    title: string;
    completed: number;
    total: number;
  } | null;
}) {
  const [tab, setTab] = useState<DetailTab>(initialTab);
  const [showMobileBar, setShowMobileBar] = useState(true);
  const tabsRef = useRef<HTMLDivElement>(null);

  const allStops = useMemo(
    () => buildStops(days, activityStatuses),
    [days, activityStatuses],
  );
  const activityCount = useMemo(() => activityCountOf(days), [days]);
  const mappedStops = useMemo(() => allStops.filter((stop) => stop.mapped), [allStops]);
  const mappedCount = mappedStops.length;
  const unmappedCount = activityCount - mappedCount;
  const gallery = useMemo(() => buildGallery(template, allStops), [template, allStops]);
  const approxDistanceKm = useMemo(() => {
    if (mappedStops.length < 2) return null;
    const distance = routeDistanceKm(
      mappedStops.map((stop) => ({
        latitude: stop.latitude ?? 0,
        longitude: stop.longitude ?? 0,
      })),
    );
    return distance > 0 ? distance : null;
  }, [mappedStops]);

  useEffect(() => {
    function onPopState() {
      const value = new URLSearchParams(window.location.search).get("tab");
      setTab(isDetailTab(value) ? value : "itinerary");
    }
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    const footer = document.querySelector("footer");
    if (!footer) return;
    const observer = new IntersectionObserver(
      ([entry]) => setShowMobileBar(!entry.isIntersecting),
      { rootMargin: "0px 0px -8px 0px" },
    );
    observer.observe(footer);
    return () => observer.disconnect();
  }, []);

  function changeTab(next: DetailTab) {
    if (next === tab) return;
    setTab(next);

    const url = new URL(window.location.href);
    if (next === "itinerary") {
      url.searchParams.delete("tab");
    } else {
      url.searchParams.set("tab", next);
    }
    window.history.pushState(
      { ...(window.history.state as Record<string, unknown> | null), tab: next },
      "",
      url,
    );

    const anchor = tabsRef.current;
    if (anchor && anchor.getBoundingClientRect().top < 0) {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({
        top: window.scrollY + anchor.getBoundingClientRect().top - 88,
        behavior: reduced ? "auto" : "smooth",
      });
    }
  }

  return (
    <TemplateSaveProvider templateId={template.id} initialSaved={template.saved}>
      <style>{`
        @media (max-width: 1023px) {
          body:has([data-template-detail]) [aria-label="Back to top"] {
            right: auto !important;
            left: 1rem !important;
            bottom: calc(5.5rem + env(safe-area-inset-bottom)) !important;
          }
        }
      `}</style>
      <div data-template-detail className="min-h-screen bg-background pb-28 lg:pb-16">
        <div className="mx-auto w-full max-w-[1440px] px-4 pb-0 pt-4 sm:px-6 sm:pt-6 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            className="flex min-w-0 flex-wrap items-center gap-1.5 text-[0.68rem] text-muted-foreground"
          >
            <Link
              href="/templates"
              className="rounded-sm transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              Templates
            </Link>
            <ChevronRight aria-hidden className="size-3 text-muted-foreground/70" />
            <Link
              href={`/templates?province=${encodeURIComponent(template.province)}`}
              className="rounded-sm transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {template.province}
            </Link>
            <ChevronRight aria-hidden className="size-3 text-muted-foreground/70" />
            <span
              aria-current="page"
              className="min-w-0 max-w-[18rem] truncate text-foreground/75 sm:max-w-none"
            >
              {template.title}
            </span>
          </nav>

          <div className="mt-4">
            <TemplateHero
              template={template}
              images={gallery}
              activityCount={activityCount}
            />
          </div>

          <CreatorBar
            template={template}
            signedIn={signedIn}
            isOwner={isOwner}
            activityCount={activityCount}
          />

          <div ref={tabsRef} className="mt-8 scroll-mt-24">
            <Tabs
              value={tab}
              onValueChange={(value) => {
                if (isDetailTab(value)) changeTab(value);
              }}
              className="gap-0"
            >
              <div className="flex flex-col gap-4 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between">
                <TabsList
                  aria-label="Template sections"
                  className="!h-auto w-full justify-stretch gap-1 rounded-full border border-border bg-muted p-1.5 lg:w-auto"
                >
                  {DETAIL_TABS.map((item) => {
                    const Icon = tabIcons[item.value];
                    return (
                      <TabsTrigger
                        key={item.value}
                        value={item.value}
                        className={cn(
                          "!h-11 flex-1 gap-2 rounded-full px-3 text-xs font-semibold text-travel-deep transition-colors duration-200 data-active:!bg-primary data-active:!text-primary-foreground sm:px-5 sm:text-sm lg:flex-none",
                        )}
                      >
                        <Icon aria-hidden className="size-4" />
                        {item.label}
                      </TabsTrigger>
                    );
                  })}
                </TabsList>

                <p className="hidden text-[0.68rem] text-muted-foreground sm:block">
                  <span className="nums">{template.durationDays}</span>{" "}
                  {template.durationDays === 1 ? "day" : "days"} ·{" "}
                  <span className="nums">{activityCount}</span>{" "}
                  {activityCount === 1 ? "stop" : "stops"} · {template.province}
                </p>
              </div>

              <TabsContent value="itinerary" className="mt-8 outline-none">
                <ItineraryPanel
                  template={template}
                  days={days}
                  stops={allStops}
                  related={related}
                  signedIn={signedIn}
                  activityCount={activityCount}
                  mappedCount={mappedCount}
                  approxDistanceKm={approxDistanceKm}
                  viewerTrip={viewerTrip}
                />
              </TabsContent>

              <TabsContent value="map" className="mt-8 outline-none">
                <MapPanel
                  template={template}
                  days={days}
                  stops={allStops}
                  related={related}
                  signedIn={signedIn}
                  activityCount={activityCount}
                  mappedCount={mappedCount}
                  unmappedCount={unmappedCount}
                  approxDistanceKm={approxDistanceKm}
                />
              </TabsContent>

              <TabsContent value="gallery" className="mt-8 outline-none">
                <GalleryPanel
                  template={template}
                  gallery={gallery}
                  related={related}
                  signedIn={signedIn}
                  activityCount={activityCount}
                  mappedCount={mappedCount}
                  approxDistanceKm={approxDistanceKm}
                />
              </TabsContent>
            </Tabs>
          </div>
        </div>

        {showMobileBar && (
          <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 px-3 pb-[calc(0.7rem+env(safe-area-inset-bottom))] pt-2.5 shadow-[0_-18px_40px_-30px_rgba(24,37,29,.45)] backdrop-blur-lg sm:px-4 lg:hidden">
            <div className="mx-auto flex max-w-lg items-center gap-2.5">
              <div className="mr-auto min-w-0">
                <p className="text-[0.55rem] uppercase tracking-[0.12em] text-muted-foreground">
                  Estimated budget
                </p>
                <p className="nums truncate font-heading text-sm font-bold text-foreground">
                  {formatCurrency(template.estimatedBudget)}
                  <span className="ml-1 text-[0.58rem] font-normal text-muted-foreground">
                    / person
                  </span>
                </p>
              </div>
              <DetailSaveButton
                label={false}
                className="size-11 shrink-0 !px-0"
              />
              <UseTemplateButton
                templateId={template.id}
                signedIn={signedIn}
                className="h-11 flex-1 !rounded-full !bg-primary !text-primary-foreground hover:!bg-primary/90"
              />
            </div>
          </div>
        )}
      </div>
    </TemplateSaveProvider>
  );
}
