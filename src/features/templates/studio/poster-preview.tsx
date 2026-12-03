"use client";

import Image from "next/image";
import { Clock3, MapPin, Route, Wallet } from "lucide-react";
import { formatCurrency, initials, pluralize } from "@/lib/utils";
import type { BuilderState, CreatorInfo } from "./types";

export function PosterPreview({
  state,
  creator,
  label = "Draft preview",
  className,
}: {
  state: BuilderState;
  creator: CreatorInfo;
  label?: string;
  className?: string;
}) {
  const activityCount = state.days.reduce(
    (total, day) => total + day.activities.length,
    0,
  );

  return (
    <article
      aria-label="Live poster card preview"
      className={
        "group relative flex aspect-[4/5] min-h-[300px] flex-col overflow-hidden rounded-[18px] bg-forest text-cream " +
        (className ?? "")
      }
    >
      {state.coverImageUrl ? (
        <Image
          key={state.coverImageUrl}
          src={state.coverImageUrl}
          unoptimized={state.coverImageUrl.startsWith("/api/media/")}
          alt=""
          fill
          sizes="(max-width: 1024px) 400px, 30vw"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
        />
      ) : (
        <div className="absolute inset-0 bg-forest-soft" />
      )}
      <span
        aria-hidden
        className="absolute inset-0 bg-gradient-to-t from-forest via-forest/55 to-forest/5"
      />

      <div className="relative z-10 flex h-full flex-col justify-between p-4 sm:p-5">
        <div className="flex items-start justify-between gap-2">
          <span className="rounded-full bg-cream/95 px-2.5 py-1.5 text-[0.55rem] font-bold uppercase tracking-[0.12em] text-forest shadow-sm backdrop-blur">
            {state.category}
          </span>
          <span className="rounded-full border border-cream/20 bg-forest/55 px-2.5 py-1.5 text-[0.55rem] font-semibold uppercase tracking-[0.1em] text-lime backdrop-blur">
            {label}
          </span>
        </div>

        <div>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-full bg-forest/65 px-2 py-1 text-[0.58rem] font-medium text-cream backdrop-blur-sm">
              <MapPin aria-hidden className="size-2.5 text-lime" />
              <span className="max-w-[9rem] truncate">
                {state.province || "Province"}
              </span>
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-cream/15 px-2 py-1 text-[0.58rem] font-medium text-cream backdrop-blur-sm">
              <Clock3 aria-hidden className="size-2.5 text-lime" />
              {pluralize(state.days.length, "day")}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-cream/15 px-2 py-1 text-[0.58rem] font-medium text-cream backdrop-blur-sm">
              <Wallet aria-hidden className="size-2.5 text-lime" />
              {/^\d+(?:\.\d{1,2})?$/.test(state.estimatedBudget) && Number(state.estimatedBudget) <= 100000
                ? formatCurrency(Number(state.estimatedBudget))
                : "Budget not set"}
            </span>
          </div>

          <h3 className="mt-2.5 line-clamp-2 font-heading text-[clamp(1.2rem,1.6vw,1.55rem)] font-semibold leading-[1.04] tracking-[-0.04em] text-cream">
            {state.title.trim() || "Your route title"}
          </h3>

          <p className="mt-1.5 line-clamp-2 text-[0.72rem] leading-5 text-cream/70">
            {state.description.trim() ||
              "Your description will appear here once you write it."}
          </p>

          <div className="mt-4 flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2">
              <span className="relative size-7 shrink-0 overflow-hidden rounded-full bg-mist ring-2 ring-lime/70">
                {creator.avatarUrl ? (
                  <Image
                    src={creator.avatarUrl}
                    alt=""
                    fill
                    sizes="28px"
                    className="object-cover"
                  />
                ) : (
                  <span className="flex size-full items-center justify-center text-[0.55rem] font-bold text-forest">
                    {initials(creator.name) || "T"}
                  </span>
                )}
              </span>
              <span className="truncate text-[0.65rem] text-cream/85">
                by{" "}
                <span className="font-semibold text-cream">
                  {creator.name || "You"}
                </span>
              </span>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1 text-[0.62rem] text-cream/80">
              <Route aria-hidden className="size-3 text-lime" />
              {activityCount} stops
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}
