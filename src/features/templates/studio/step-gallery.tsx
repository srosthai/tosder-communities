"use client";

import Image from "next/image";
import { Camera, Images, Info, Sparkles } from "lucide-react";
import { CoverPicker } from "./cover-picker";
import {
  buildCoverLibrary,
  type BuilderState,
  type DestinationOption,
  type GalleryItem,
} from "./types";
import { cn, pluralize } from "@/lib/utils";

function tileClass(index: number, count: number) {
  if (count === 1) return "col-span-2 row-span-2 lg:col-span-4";
  if (count === 2 && index === 1) return "col-span-2 row-span-2";
  if (count === 3 && index > 0) return "col-span-2";
  if (index === 0) return "col-span-2 row-span-2";
  return "col-span-1";
}

export function StepGallery({
  state,
  destinations,
  gallery,
  coverError,
  onCoverChange,
}: {
  state: BuilderState;
  destinations: DestinationOption[];
  gallery: GalleryItem[];
  coverError?: string;
  onCoverChange: (image: string) => void;
}) {
  const library = buildCoverLibrary(state, destinations);

  return (
    <div className="space-y-5">
      <header>
        <p className="text-[0.62rem] font-bold uppercase tracking-[0.18em] text-travel-deep">
          Step 3 of 4 · Photos & gallery
        </p>
        <h2 className="mt-2 font-heading text-[clamp(1.8rem,3.2vw,2.6rem)] font-semibold leading-[1.02] tracking-[-0.045em] text-foreground">
          Show them what it&apos;s like.
        </h2>
        <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
          The public gallery is built from your cover and the real covers of the
          destinations on your route. There is no separate gallery to upload to.
        </p>
      </header>

      <section className="rounded-2xl border border-border bg-card p-4 sm:p-6">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h3 className="flex items-center gap-2 font-heading text-lg font-semibold tracking-[-0.02em] text-foreground">
              <Camera aria-hidden className="size-4 text-travel-deep" />
              Choose the cover
            </h3>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">
              The cover leads the poster card and the top of the public route.
              {library.length > 0
                ? ` ${pluralize(library.length, "real destination photo")} available.`
                : ""}
            </p>
          </div>
          <span className="rounded-full border border-border bg-muted px-2.5 py-1 text-[0.6rem] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
            Required
          </span>
        </div>

        <CoverPicker
          state={state}
          destinations={destinations}
          onCoverChange={onCoverChange}
          coverError={coverError}
        />
      </section>

      <section className="rounded-2xl border border-border bg-card p-4 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="flex items-center gap-2 font-heading text-lg font-semibold tracking-[-0.02em] text-foreground">
              <Images aria-hidden className="size-4 text-travel-deep" />
              Gallery preview
            </h3>
            <p className="mt-1 max-w-xl text-xs leading-5 text-muted-foreground">
              This is the gallery travelers will see: the cover plus the covers
              of destination-linked stops, deduped by image.
            </p>
          </div>
          <span className="rounded-full border border-border bg-muted px-2.5 py-1 text-[0.6rem] font-medium text-muted-foreground">
            {pluralize(gallery.length, "photo")}
          </span>
        </div>

        {gallery.length > 0 ? (
          <div className="mt-4 grid auto-rows-[130px] grid-cols-2 gap-2.5 sm:auto-rows-[170px] lg:grid-cols-4">
            {gallery.map((item, index) => (
              <div
                key={item.id}
                className={cn(
                  "group relative overflow-hidden rounded-2xl bg-forest text-cream",
                  tileClass(index, gallery.length),
                )}
              >
                <Image
                  src={item.src}
                  alt={item.alt}
                  fill
                  sizes={
                    index === 0
                      ? "(max-width: 640px) 100vw, 50vw"
                      : "(max-width: 640px) 50vw, 25vw"
                  }
                  className="object-cover"
                />
                <span
                  aria-hidden
                  className="absolute inset-0 bg-gradient-to-t from-forest/90 via-forest/15 to-transparent"
                />
                {item.isCover && (
                  <span className="absolute left-2.5 top-2.5 rounded-full bg-lime px-2 py-0.5 text-[0.55rem] font-bold uppercase tracking-[0.1em] text-forest">
                    Cover
                  </span>
                )}
                <div className="absolute inset-x-0 bottom-0 p-3">
                  <p className="text-[0.55rem] font-bold uppercase tracking-[0.13em] text-lime">
                    {item.place}
                  </p>
                  <p className="mt-0.5 line-clamp-2 font-heading text-[0.82rem] font-semibold leading-tight tracking-[-0.015em] text-cream">
                    {item.caption}
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-4 rounded-2xl border border-dashed border-border bg-muted/20 px-5 py-10 text-center">
            <p className="font-heading text-base font-semibold text-foreground">
              No gallery photos yet
            </p>
            <p className="mx-auto mt-1 max-w-sm text-xs leading-5 text-muted-foreground">
              Add a cover in step 1, or link a stop to a destination in step 2, to
              bring real photography into this gallery.
            </p>
          </div>
        )}

        <div className="mt-4 flex items-start gap-2 rounded-xl bg-muted/50 px-3 py-2.5 text-[0.68rem] leading-5 text-muted-foreground">
          <Info aria-hidden className="mt-0.5 size-3.5 shrink-0 text-travel-deep" />
          <p>
            Captions are derived from the destination and stop names. They are not
            stored as separate gallery fields, so this studio doesn&apos;t offer
            editable captions. Direct uploads and gallery ordering also aren&apos;t
            supported by the current schema.
          </p>
        </div>
      </section>

      <div className="flex items-start gap-2 rounded-2xl border border-border bg-card px-4 py-3 text-xs leading-5 text-muted-foreground">
        <Sparkles aria-hidden className="mt-0.5 size-4 shrink-0 text-travel-deep" />
        <p>
          Want more photos? Link more stops to destinations in step 2. Each linked
          destination can contribute its real cover once.
        </p>
      </div>
    </div>
  );
}
