"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { Clock3, ListChecks, MapPin, Wallet } from "lucide-react";
import type { TemplateDetailData } from "@/db/queries";
import { ShareButton } from "@/features/templates/share-button";
import { cn, formatCurrency } from "@/lib/utils";
import type { GalleryItem } from "./types";
import { DetailSaveButton } from "./template-save";

export function TemplateHero({
  template,
  images,
  activityCount,
}: {
  template: TemplateDetailData;
  images: GalleryItem[];
  activityCount: number;
}) {
  const slides =
    images.length > 0
      ? images
      : [
          {
            id: "cover",
            src: template.coverImageUrl,
            alt: template.title,
            place: template.province,
            caption: template.title,
          },
        ];
  const [index, setIndex] = useState(0);
  const touchStart = useRef<number | null>(null);
  const canSlide = slides.length > 1;

  function goTo(next: number) {
    if (!canSlide) return;
    setIndex((next + slides.length) % slides.length);
  }

  function onTouchStart(event: React.TouchEvent) {
    touchStart.current = event.touches[0]?.clientX ?? null;
  }

  function onTouchEnd(event: React.TouchEvent) {
    if (touchStart.current === null) return;
    const delta = (event.changedTouches[0]?.clientX ?? 0) - touchStart.current;
    touchStart.current = null;
    if (Math.abs(delta) < 42) return;
    goTo(index + (delta < 0 ? 1 : -1));
  }

  return (
    <section
      aria-labelledby="template-title"
      aria-roledescription="carousel"
      aria-label="Route photography"
      className="relative overflow-hidden rounded-[24px] bg-forest lg:h-[clamp(470px,40vw,590px)]"
    >
      <div
        className="relative h-[320px] overflow-hidden sm:h-[380px] lg:absolute lg:inset-0 lg:h-full"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        <div
          className="flex h-full transition-transform duration-300 ease-out motion-reduce:transition-none"
          style={{ transform: `translate3d(-${index * 100}%, 0, 0)` }}
        >
          {slides.map((slide, slideIndex) => (
            <div
              key={slide.id}
              aria-hidden={slideIndex !== index}
              className="relative h-full w-full shrink-0"
            >
              <Image
                src={slide.src}
                unoptimized={slide.src.startsWith("/api/media/")}
                alt={slide.alt}
                fill
                priority={slideIndex === 0}
                sizes="(max-width: 1024px) 100vw, 1440px"
                className="object-cover"
              />
            </div>
          ))}
        </div>

        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-forest/85 via-forest/20 to-forest/25 lg:from-forest/95 lg:via-forest/35 lg:to-forest/15"
        />

        <div className="absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-3 p-4 sm:p-6">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <span className="rounded-full bg-cream/95 px-3 py-1.5 text-[0.6rem] font-bold uppercase tracking-[0.14em] text-forest shadow-sm backdrop-blur">
              {template.category}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-forest/35 px-3 py-1.5 text-[0.66rem] font-medium text-white backdrop-blur-md">
              <MapPin aria-hidden className="size-3 text-lime" />
              <span className="truncate">
                {template.province}
                <span className="hidden sm:inline">, Cambodia</span>
              </span>
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <div className="[&>button]:h-11 [&>button]:rounded-full [&>button]:border-white/35 [&>button]:bg-white/92 [&>button]:px-3.5 [&>button]:text-forest [&>button]:shadow-sm [&>button]:backdrop-blur">
              <ShareButton title={template.title} />
            </div>
            <DetailSaveButton
              label={false}
              className="size-11 !border-white/35 !bg-white/92 !px-0 !text-forest shadow-sm backdrop-blur"
            />
          </div>
        </div>

        {canSlide && (
          <div className="absolute inset-x-0 bottom-0 z-20 flex items-center justify-between gap-3 p-4 sm:p-6 lg:hidden">
            <span
              aria-live="polite"
              className="nums rounded-full border border-white/25 bg-forest/45 px-2.5 py-1 text-[0.6rem] font-medium text-white backdrop-blur-sm"
            >
              {index + 1} / {slides.length}
            </span>
            <div
              role="group"
              aria-label="Choose a photo"
              className="flex items-center gap-0.5 rounded-full border border-white/20 bg-forest/40 px-1.5 py-1 backdrop-blur-sm"
            >
              {slides.map((slide, slideIndex) => (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => goTo(slideIndex)}
                  aria-label={`Show photo ${slideIndex + 1} of ${slides.length}: ${slide.place}`}
                  aria-pressed={slideIndex === index}
                  className="flex size-11 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-lime"
                >
                  <span
                    aria-hidden
                    className={cn(
                      "block h-1.5 rounded-full transition-all duration-200",
                      slideIndex === index
                        ? "w-4 bg-lime"
                        : "w-1.5 bg-white/65",
                    )}
                  />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="relative z-10 bg-background px-5 pb-5 pt-5 sm:px-7 sm:pb-7 lg:absolute lg:inset-x-0 lg:bottom-0 lg:bg-transparent lg:px-10 lg:pb-9 lg:pt-20 xl:px-12">
        <h1
          id="template-title"
          className="max-w-[16ch] font-heading text-[clamp(2.3rem,6.6vw,4.5rem)] font-semibold leading-[0.95] tracking-[-0.055em] text-foreground lg:text-white"
        >
          {template.title}
        </h1>
        <p className="mt-3 max-w-[54ch] text-[0.92rem] leading-6 text-muted-foreground sm:text-[0.98rem] sm:leading-7 lg:mt-4 lg:text-cream/85">
          {template.description}
        </p>

        <ul className="mt-4 flex flex-wrap items-center gap-2 lg:mt-6">
          <li className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-2 text-[0.7rem] font-medium text-foreground lg:border-white/25 lg:bg-white/10 lg:text-cream lg:backdrop-blur-md">
            <Clock3 aria-hidden className="size-3.5 text-travel-deep lg:text-lime" />
            {template.durationDays} {template.durationDays === 1 ? "day" : "days"}
          </li>
          <li className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-2 text-[0.7rem] font-medium text-foreground lg:border-white/25 lg:bg-white/10 lg:text-cream lg:backdrop-blur-md">
            <ListChecks aria-hidden className="size-3.5 text-travel-deep lg:text-lime" />
            {activityCount} {activityCount === 1 ? "activity" : "activities"}
          </li>
          <li
            aria-label={`Estimated budget ${formatCurrency(template.estimatedBudget)} per person`}
            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-2 text-[0.7rem] font-medium text-foreground lg:border-white/25 lg:bg-white/10 lg:text-cream lg:backdrop-blur-md"
          >
            <Wallet aria-hidden className="size-3.5 text-travel-deep lg:text-lime" />
            <span className="nums font-semibold">
              {formatCurrency(template.estimatedBudget)}
            </span>
            <span className="text-muted-foreground lg:text-cream/70">est.</span>
          </li>
        </ul>
      </div>
    </section>
  );
}
