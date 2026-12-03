"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Expand, ImageOff, X } from "lucide-react";
import type { TemplateCardData, TemplateDetailData } from "@/db/queries";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { RelatedTemplates } from "./related-templates";
import { RoutePass } from "./route-pass";
import { StickyRail } from "./sticky-rail";
import type { GalleryItem } from "./types";

function tileClass(index: number, count: number) {
  if (count === 1) return "col-span-2 row-span-2 lg:col-span-4";
  if (count === 2 && index === 1) return "col-span-2 row-span-2";
  if (count === 3 && index > 0) return "col-span-2";
  if (index === 0) return "col-span-2 row-span-2";
  if (count === 4 && index === 1) return "col-span-2 sm:col-span-2";
  return "col-span-1";
}

export function GalleryPanel({
  template,
  gallery,
  related,
  signedIn,
  activityCount,
  mappedCount,
  approxDistanceKm,
}: {
  template: TemplateDetailData;
  gallery: GalleryItem[];
  related: TemplateCardData[];
  signedIn: boolean;
  activityCount: number;
  mappedCount: number;
  approxDistanceKm: number | null;
}) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const touchStart = useRef<number | null>(null);
  const active = activeIndex !== null ? gallery[activeIndex] : null;

  const close = useCallback(() => setActiveIndex(null), []);
  const go = useCallback(
    (delta: number) => {
      setActiveIndex((current) => {
        if (current === null || gallery.length === 0) return current;
        return (current + delta + gallery.length) % gallery.length;
      });
    },
    [gallery.length],
  );

  useEffect(() => {
    if (activeIndex === null) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        go(1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        go(-1);
      } else if (event.key === "Escape") {
        close();
      }
    }

    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [activeIndex, close, go]);

  function onTouchStart(event: React.TouchEvent) {
    touchStart.current = event.touches[0]?.clientX ?? null;
  }

  function onTouchEnd(event: React.TouchEvent) {
    if (touchStart.current === null) return;
    const delta = (event.changedTouches[0]?.clientX ?? 0) - touchStart.current;
    touchStart.current = null;
    if (Math.abs(delta) < 46) return;
    go(delta < 0 ? 1 : -1);
  }

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="inline-flex items-center gap-2 text-[0.6rem] font-bold uppercase tracking-[0.18em] text-travel-deep">
            <span aria-hidden className="size-1.5 rounded-full bg-lime" />
            Photo log
          </p>
          <h2
            id="gallery-heading"
            className="mt-2 font-heading text-[clamp(2rem,3.4vw,3.1rem)] font-semibold leading-[0.98] tracking-[-0.05em] text-foreground"
          >
            Trip Gallery.
          </h2>
          <span aria-hidden className="mt-2 block h-1.5 w-16 rounded-full bg-lime" />
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
            Real photography from the places on this route — the cover and the
            destination stops, with nothing borrowed from elsewhere.
          </p>
        </div>
        <p className="w-fit shrink-0 rounded-full border border-border bg-card px-3 py-1.5 text-[0.65rem] text-muted-foreground">
          {gallery.length} {gallery.length === 1 ? "photo" : "photos"}
        </p>
      </div>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,1fr)]">
        <div className="min-w-0">
          {gallery.length === 0 ? (
            <div className="flex min-h-[320px] flex-col items-center justify-center gap-3 rounded-[20px] border border-dashed border-border bg-card px-6 text-center">
              <span className="flex size-12 items-center justify-center rounded-full bg-muted text-travel-deep">
                <ImageOff aria-hidden className="size-5" />
              </span>
              <p className="font-heading text-base font-semibold text-foreground">
                No photos for this route yet
              </p>
              <p className="max-w-sm text-xs leading-5 text-muted-foreground">
                The template cover or its destination covers will appear here once
                they are available. Nothing is substituted.
              </p>
            </div>
          ) : (
            <div className="grid auto-rows-[150px] grid-cols-2 gap-3 sm:auto-rows-[180px] lg:auto-rows-[190px] lg:grid-cols-4">
              {gallery.map((item, index) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveIndex(index)}
                  aria-label={`Open photo ${index + 1} of ${gallery.length}: ${item.place}, ${item.caption}`}
                  className={cn(
                    "group relative overflow-hidden rounded-[18px] bg-forest text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest",
                    tileClass(index, gallery.length),
                  )}
                >
                  <Image
                    src={item.src}
                    unoptimized={item.src.startsWith("/api/media/")}
                    alt={item.alt}
                    fill
                    sizes={
                      index === 0
                        ? "(max-width: 640px) 100vw, 50vw"
                        : "(max-width: 640px) 50vw, 25vw"
                    }
                    className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04] motion-reduce:transition-none"
                  />
                  <span
                    aria-hidden
                    className="absolute inset-0 bg-gradient-to-t from-forest/90 via-forest/20 to-forest/5"
                  />
                  <span
                    aria-hidden
                    className="absolute right-3 top-3 flex size-10 items-center justify-center rounded-full border border-white/25 bg-white/15 text-white backdrop-blur-md transition-colors duration-200 group-hover:bg-lime group-hover:text-forest"
                  >
                    <Expand className="size-4" />
                  </span>
                  <span className="absolute inset-x-0 bottom-0 z-10 flex flex-col gap-0.5 p-3.5 sm:p-4">
                    <span className="text-[0.56rem] font-bold uppercase tracking-[0.16em] text-lime">
                      {item.place}
                    </span>
                    <span className="line-clamp-2 font-heading text-[0.88rem] font-semibold leading-snug tracking-[-0.02em] text-cream">
                      {item.caption}
                    </span>
                  </span>
                  <span className="sr-only">Open larger photo</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <StickyRail className="space-y-5">
          <RoutePass
            template={template}
            signedIn={signedIn}
            activityCount={activityCount}
            mappedCount={mappedCount}
            approxDistanceKm={approxDistanceKm}
          />
          <RelatedTemplates province={template.province} templates={related} />
        </StickyRail>
      </div>

      <Dialog
        open={activeIndex !== null}
        onOpenChange={(open) => {
          if (!open) setActiveIndex(null);
        }}
      >
        <DialogContent
          showCloseButton={false}
          className="!inset-0 !left-0 !top-0 !block !h-dvh !w-screen !max-w-none !translate-x-0 !translate-y-0 !rounded-none !border-0 !bg-[#0d1710] !p-0 !shadow-none"
        >
          <DialogTitle className="sr-only">Trip gallery</DialogTitle>
          <DialogDescription className="sr-only">
            Fullscreen photo viewer. Use the left and right arrow keys to move
            between photos, and Escape to close.
          </DialogDescription>

          {active && activeIndex !== null && (
            <div className="flex h-dvh w-screen flex-col bg-[#0d1710] text-cream">
              <div className="flex items-center justify-between gap-3 px-4 pb-1 pt-4 sm:px-6">
                <p className="nums rounded-full border border-cream/20 px-3 py-1.5 text-[0.68rem] font-medium text-cream/85">
                  {activeIndex + 1} / {gallery.length}
                </p>
                <button
                  type="button"
                  onClick={close}
                  aria-label="Close photo viewer"
                  className="flex size-11 items-center justify-center rounded-full border border-cream/20 bg-cream/10 text-cream transition-colors hover:bg-cream/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime"
                >
                  <X aria-hidden className="size-5" />
                </button>
              </div>

              <div
                className="relative min-h-0 flex-1"
                onTouchStart={onTouchStart}
                onTouchEnd={onTouchEnd}
              >
                <Image
                  src={active.src}
                  unoptimized={active.src.startsWith("/api/media/")}
                  alt={active.alt}
                  fill
                  sizes="100vw"
                  className="object-contain p-3 sm:p-8"
                />

                {gallery.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => go(-1)}
                      aria-label="Previous photo"
                      className="absolute left-3 top-1/2 z-10 flex size-11 -translate-y-1/2 items-center justify-center rounded-full border border-cream/20 bg-forest/55 text-cream backdrop-blur-md transition-colors hover:bg-forest/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime sm:left-6 sm:size-12"
                    >
                      <ChevronLeft aria-hidden className="size-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => go(1)}
                      aria-label="Next photo"
                      className="absolute right-3 top-1/2 z-10 flex size-11 -translate-y-1/2 items-center justify-center rounded-full border border-cream/20 bg-forest/55 text-cream backdrop-blur-md transition-colors hover:bg-forest/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime sm:right-6 sm:size-12"
                    >
                      <ChevronRight aria-hidden className="size-5" />
                    </button>
                  </>
                )}
              </div>

              <div className="flex flex-col gap-2 px-5 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-2 sm:flex-row sm:items-end sm:justify-between sm:px-8 sm:pb-6">
                <div className="min-w-0">
                  <p className="text-[0.6rem] font-bold uppercase tracking-[0.16em] text-lime">
                    {active.place}
                  </p>
                  <h3 className="mt-1 font-heading text-lg font-semibold leading-tight tracking-[-0.03em] text-cream sm:text-xl">
                    {active.caption}
                  </h3>
                </div>
                <p className="hidden shrink-0 text-[0.62rem] text-cream/55 sm:block">
                  Use ← → to browse · Esc to close
                </p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
