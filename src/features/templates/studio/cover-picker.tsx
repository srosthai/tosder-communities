"use client";

import Image from "next/image";
import { useState } from "react";
import { Check, ImageIcon, Images, Link2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import {
  buildCoverLibrary,
  type BuilderState,
  type DestinationOption,
} from "./types";

export function CoverPicker({
  state,
  destinations,
  onCoverChange,
  coverError,
  compact = false,
}: {
  state: BuilderState;
  destinations: DestinationOption[];
  onCoverChange: (image: string) => void;
  coverError?: string;
  compact?: boolean;
}) {
  const [showUrl, setShowUrl] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const library = buildCoverLibrary(state, destinations);
  const selectedInLibrary = library.some(
    (item) => item.image === state.coverImageUrl,
  );
  const relevant = library.filter((item) => item.relevant);
  const visible = showAll
    ? library
    : (relevant.length > 0 ? relevant : library).slice(0, compact ? 6 : 10);

  return (
    <div id="studio-cover" className="scroll-mt-28">
      <div className="overflow-hidden rounded-2xl border border-border bg-card">
        <div className="relative aspect-[16/9] bg-mist">
          {state.coverImageUrl ? (
            <Image
              src={state.coverImageUrl}
              alt={state.title ? `${state.title} cover preview` : "Trip cover preview"}
              fill
              sizes="(max-width: 1024px) 100vw, 720px"
              className="object-cover"
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-2 text-muted-foreground">
              <ImageIcon aria-hidden className="size-6" />
              <p className="text-xs">No cover selected yet</p>
            </div>
          )}
          <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-gradient-to-t from-forest/90 via-forest/35 to-transparent p-4 pt-12">
            <div className="min-w-0">
              <p className="text-[0.58rem] font-bold uppercase tracking-[0.16em] text-lime">
                Current cover
              </p>
              <p className="mt-1 truncate text-sm font-semibold text-cream">
                {state.province || "Choose a province"}
              </p>
            </div>
            {selectedInLibrary && (
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-cream/95 px-2.5 py-1 text-[0.6rem] font-semibold text-forest">
                <Check aria-hidden className="size-3" />
                From library
              </span>
            )}
          </div>
        </div>
        <div className="flex flex-col gap-2 border-t border-border p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs leading-5 text-muted-foreground">
            A cover is required, so this one can&apos;t be removed. Pick another
            real destination photo to replace it.
          </p>
          <Button
            type="button"
            variant="outline"
            className="h-11 shrink-0 rounded-xl border-border"
            onClick={() => setShowUrl((value) => !value)}
            aria-expanded={showUrl}
          >
            <Link2 aria-hidden className="size-4" />
            {showUrl ? "Hide image URL" : "Use an image URL"}
          </Button>
        </div>
      </div>

      {showUrl && (
        <div className="mt-3 rounded-2xl border border-dashed border-border bg-muted/30 p-4">
          <Label htmlFor="studio-cover-url" className="text-xs">
            Optional custom image URL
          </Label>
          <Input
            id="studio-cover-url"
            value={state.coverImageUrl}
            onChange={(event) => onCoverChange(event.target.value)}
            placeholder="https://… or /images/angkor-dawn.webp"
            className="mt-2 h-11 rounded-xl border-input"
            aria-invalid={Boolean(coverError)}
            aria-describedby={coverError ? "studio-cover-error" : undefined}
          />
          {coverError && (
            <p id="studio-cover-error" className="mt-1.5 text-xs text-destructive">
              {coverError}
            </p>
          )}
          <p className="mt-2 text-[0.68rem] leading-5 text-muted-foreground">
            Advanced fallback only. Direct uploads aren&apos;t available in this MVP
            because there is no image storage service.
          </p>
        </div>
      )}

      {coverError && !showUrl && (
        <p id="studio-cover-error" className="mt-2 text-xs text-destructive">
          {coverError}
        </p>
      )}

      <div className="mt-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <Images aria-hidden className="size-4 text-travel-deep" />
              Destination photo library
            </p>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">
              {relevant.length > 0
                ? `Photos from ${state.province || "your selected destinations"} and the stops on this route.`
                : "Real photos published on TosDer destinations. Link a destination in your route to narrow this list."}
            </p>
          </div>
          {library.length > visible.length && (
            <button
              type="button"
              onClick={() => setShowAll(true)}
              className="inline-flex h-11 items-center rounded-full border border-border bg-card px-3 text-xs font-medium text-foreground transition-colors hover:bg-muted"
            >
              Show all {library.length} photos
            </button>
          )}
        </div>

        {library.length === 0 ? (
          <div className="mt-3 rounded-2xl border border-dashed border-border bg-card p-5 text-center">
            <p className="text-sm font-medium text-foreground">
              No destination photos available
            </p>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">
              Use the optional image URL above until destination photos are
              published.
            </p>
          </div>
        ) : (
          <div
            className={cn(
              "mt-3 grid gap-2.5",
              compact
                ? "grid-cols-3 sm:grid-cols-4"
                : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4",
            )}
          >
            {visible.map((item) => {
              const selected = state.coverImageUrl === item.image;
              return (
                <button
                  key={item.image}
                  type="button"
                  onClick={() => onCoverChange(item.image)}
                  aria-pressed={selected}
                  aria-label={`Use ${item.name}, ${item.province} as the cover`}
                  className={cn(
                    "group relative overflow-hidden rounded-xl border-2 bg-mist text-left transition-[border-color,transform] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                    selected
                      ? "border-lime"
                      : "border-transparent hover:-translate-y-0.5 hover:border-border",
                  )}
                >
                  <span className="relative block aspect-[4/3]">
                    <Image
                      src={item.image}
                      alt=""
                      fill
                      sizes="(max-width: 640px) 33vw, 180px"
                      className="object-cover"
                    />
                    <span
                      aria-hidden
                      className="absolute inset-0 bg-gradient-to-t from-forest/85 via-forest/10 to-transparent"
                    />
                    <span className="absolute inset-x-0 bottom-0 block p-2">
                      <span className="block truncate text-[0.68rem] font-semibold leading-tight text-cream">
                        {item.name}
                      </span>
                      <span className="mt-0.5 block truncate text-[0.58rem] text-cream/70">
                        {item.province}
                      </span>
                    </span>
                    {selected && (
                      <span className="absolute right-1.5 top-1.5 flex size-5 items-center justify-center rounded-full bg-lime text-forest">
                        <Check aria-hidden className="size-3" />
                      </span>
                    )}
                    {item.relevant && !selected && (
                      <span className="absolute left-1.5 top-1.5 rounded-full bg-cream/90 px-1.5 py-0.5 text-[0.52rem] font-bold uppercase tracking-[0.08em] text-forest">
                        Nearby
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        <div className="mt-3 flex items-start gap-2 rounded-xl bg-muted/50 px-3 py-2.5 text-[0.68rem] leading-5 text-muted-foreground">
          <Upload aria-hidden className="mt-0.5 size-3.5 shrink-0 text-travel-deep" />
          <p>
            Direct photo uploads aren&apos;t available in this MVP — there is no
            image storage service connected. Every image here is a real
            destination cover or an explicit URL you provide.
          </p>
        </div>
      </div>
    </div>
  );
}
