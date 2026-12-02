"use client";

import {
  Building2,
  Check,
  ChevronDown,
  Compass,
  Landmark,
  Map,
  Mountain,
  Sparkles,
  Trees,
  Utensils,
  Waves,
  type LucideIcon,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SearchableSelect } from "@/components/ui/searchable-select";
import { Textarea } from "@/components/ui/textarea";
import {
  TRAVEL_CATEGORIES,
  type TravelCategory,
} from "@/lib/types";
import { cn } from "@/lib/utils";
import { CoverPicker } from "./cover-picker";
import {
  derivedProvinces,
  type BuilderState,
  type DestinationOption,
  type StudioIssue,
} from "./types";

const categoryIcons: Record<TravelCategory, LucideIcon> = {
  Temples: Landmark,
  Beaches: Waves,
  Mountains: Mountain,
  Nature: Trees,
  Culture: Sparkles,
  Food: Utensils,
  City: Building2,
  Adventure: Compass,
};

export function StepBasics({
  state,
  provinces,
  destinations,
  issues,
  compactCover = false,
  update,
}: {
  state: BuilderState;
  provinces: string[];
  destinations: DestinationOption[];
  issues: StudioIssue[];
  compactCover?: boolean;
  update: (patch: Partial<BuilderState>) => void;
}) {
  const errorFor = (path: string) =>
    issues.find((issue) => issue.path === path)?.message;
  const extraProvinces = derivedProvinces(state, destinations).filter(
    (province) => province !== state.province,
  );

  return (
    <div className="space-y-5">
      <header>
        <p className="text-[0.62rem] font-bold uppercase tracking-[0.18em] text-travel-deep">
          Step 1 of 4 · Trip basics
        </p>
        <h2 className="mt-2 font-heading text-[clamp(1.8rem,3.2vw,2.6rem)] font-semibold leading-[1.02] tracking-[-0.045em] text-foreground">
          Start with the story.
        </h2>
        <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
          Give the route a name, describe what makes it worth copying, and choose
          the frame travelers will see first.
        </p>
      </header>

      <section className="rounded-2xl border border-border bg-card p-4 sm:p-6">
        <div className="space-y-5">
          <div>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <Label htmlFor="studio-title" className="text-sm">
                Give your trip a name.
              </Label>
              <span className="nums text-[0.65rem] text-muted-foreground">
                {state.title.trim().length}/140
              </span>
            </div>
            <Input
              id="studio-title"
              value={state.title}
              onChange={(event) => update({ title: event.target.value })}
              placeholder="e.g. A slow weekend in Kampot"
              className="mt-2 h-12 rounded-xl border-input text-base font-medium"
              aria-invalid={Boolean(errorFor("title"))}
              aria-describedby={errorFor("title") ? "studio-title-error" : undefined}
              autoComplete="off"
            />
            {errorFor("title") ? (
              <p id="studio-title-error" className="mt-1.5 text-xs text-destructive">
                {errorFor("title")}
              </p>
            ) : (
              <p className="mt-1.5 text-[0.68rem] text-muted-foreground">
                Be specific about the place and the mood. At least 6 characters.
              </p>
            )}
          </div>

          <div>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <Label htmlFor="studio-description" className="text-sm">
                What makes this trip special?
              </Label>
              <span className="nums text-[0.65rem] text-muted-foreground">
                {state.description.trim().length}/2000
              </span>
            </div>
            <Textarea
              id="studio-description"
              rows={5}
              value={state.description}
              onChange={(event) => update({ description: event.target.value })}
              placeholder="Mention the pace, the moments you would repeat, and who this route suits."
              className="mt-2 min-h-32 rounded-xl border-input text-sm leading-6"
              aria-invalid={Boolean(errorFor("description"))}
              aria-describedby={
                errorFor("description") ? "studio-description-error" : "studio-description-help"
              }
            />
            {errorFor("description") ? (
              <p
                id="studio-description-error"
                className="mt-1.5 text-xs text-destructive"
              >
                {errorFor("description")}
              </p>
            ) : (
              <p
                id="studio-description-help"
                className="mt-1.5 text-[0.68rem] text-muted-foreground"
              >
                At least 20 characters. This appears on the poster card and the
                public route page.
              </p>
            )}
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <Label htmlFor="studio-province" className="text-sm">
                Where does it start?
              </Label>
              <div className="mt-2">
                <SearchableSelect
                  id="studio-province"
                  value={state.province}
                  onValueChange={(value) => update({ province: value })}
                  options={provinces.map((province) => ({
                    value: province,
                    label: province,
                  }))}
                  placeholder="Search provinces"
                  searchPlaceholder="Search provinces…"
                  emptyText="No province matches."
                  ariaLabel="Province"
                  className={cn(
                    "h-11 rounded-xl",
                    errorFor("province") &&
                      "border-destructive ring-3 ring-destructive/15",
                  )}
                />
              </div>
              {errorFor("province") ? (
                <p className="mt-1.5 text-xs text-destructive">
                  {errorFor("province")}
                </p>
              ) : (
                <p className="mt-1.5 text-[0.68rem] text-muted-foreground">
                  Used for discovery. Extra provinces are derived from linked
                  destinations, not typed separately.
                </p>
              )}
            </div>

            <div className="sm:row-span-2">
              <p className="text-sm font-medium text-foreground">Trip style</p>
              <p className="mt-1 text-[0.68rem] text-muted-foreground">
                The category shown on the poster card.
              </p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {TRAVEL_CATEGORIES.map((category, index) => {
                  const Icon = categoryIcons[category];
                  const selected = state.category === category;
                  return (
                    <label
                      key={category}
                      className={cn(
                        "flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition-colors has-[:focus-visible]:border-ring has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring/30",
                        selected
                          ? "border-lime bg-accent text-accent-foreground"
                          : "border-border bg-background text-foreground hover:bg-muted",
                      )}
                    >
                      <input
                        id={index === 0 ? "studio-category" : undefined}
                        type="radio"
                        name="studio-category"
                        value={category}
                        checked={selected}
                        onChange={() => update({ category })}
                        className="sr-only"
                      />
                      <Icon
                        aria-hidden
                        className="size-4 shrink-0 text-travel-deep"
                      />
                      <span className="min-w-0 truncate">{category}</span>
                      {selected && (
                        <Check aria-hidden className="ml-auto size-3.5 shrink-0 text-travel-deep" />
                      )}
                    </label>
                  );
                })}
              </div>
              {errorFor("category") && (
                <p className="mt-1.5 text-xs text-destructive">
                  {errorFor("category")}
                </p>
              )}
            </div>

            <div className="rounded-xl bg-muted/50 p-3 text-[0.68rem] leading-5 text-muted-foreground sm:row-span-1">
              <p className="flex items-center gap-1.5 font-medium text-foreground">
                <Map aria-hidden className="size-3.5 text-travel-deep" />
                One primary province
              </p>
              <p className="mt-1">
                The template stores one province. If your stops cross borders,
                the review step lists the extra provinces derived from those
                destinations.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-card p-4 sm:p-6">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h3 className="font-heading text-lg font-semibold tracking-[-0.02em] text-foreground">
              Cover photo
            </h3>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">
              This is the image that carries the poster card. Choose a real
              destination photo — no invented uploads.
            </p>
          </div>
          <span className="rounded-full border border-border bg-muted px-2.5 py-1 text-[0.6rem] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
            Required
          </span>
        </div>
        <CoverPicker
          state={state}
          destinations={destinations}
          onCoverChange={(coverImageUrl) => update({ coverImageUrl })}
          coverError={errorFor("coverImageUrl")}
          compact={compactCover}
        />
      </section>

      <details className="group rounded-2xl border border-border bg-card">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-4 text-sm font-semibold text-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/30 sm:p-5 [&::-webkit-details-marker]:hidden">
          <span className="flex items-center gap-2">
            <Sparkles aria-hidden className="size-4 text-travel-deep" />
            More details
            <span className="text-[0.65rem] font-normal text-muted-foreground">
              Optional
            </span>
          </span>
          <ChevronDown
            aria-hidden
            className="size-4 text-muted-foreground transition-transform group-open:rotate-180"
          />
        </summary>
        <div className="space-y-5 border-t border-border p-4 sm:p-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <Label htmlFor="studio-budget" className="text-sm">
                Your budget estimate
              </Label>
              <div className="relative mt-2">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                  $
                </span>
                <Input
                  id="studio-budget"
                  type="number"
                  min={0}
                  max={100000}
                  step={1}
                  value={state.estimatedBudget}
                  onChange={(event) =>
                    update({ estimatedBudget: Number(event.target.value) || 0 })
                  }
                  className="h-11 rounded-xl border-input pl-7"
                  aria-describedby="studio-budget-help"
                />
              </div>
              <p id="studio-budget-help" className="mt-1.5 text-[0.68rem] leading-5 text-muted-foreground">
                USD per person. This is your creator estimate; the stop budget is
                calculated separately from the costs you enter.
              </p>
            </div>

            <div>
              <p className="text-sm font-medium text-foreground">
                Additional provinces
              </p>
              <p className="mt-1 text-[0.68rem] leading-5 text-muted-foreground">
                Derived from destination-linked stops. There is no separate
                multi-province field.
              </p>
              {extraProvinces.length > 0 ? (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {extraProvinces.map((province) => (
                    <span
                      key={province}
                      className="rounded-full border border-border bg-muted px-2.5 py-1 text-[0.68rem] text-foreground"
                    >
                      {province}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="mt-2 rounded-lg bg-muted/60 px-3 py-2 text-[0.68rem] text-muted-foreground">
                  Link a destination in Build your route to see another province
                  appear here.
                </p>
              )}
            </div>
          </div>

          <div className="rounded-xl border border-dashed border-border bg-muted/30 px-3.5 py-3 text-[0.68rem] leading-5 text-muted-foreground">
            <p className="font-medium text-foreground">Not stored yet</p>
            <p className="mt-1">
              Travel pace, best season, tips, and suitable travelers aren&apos;t
              columns in the template model. This studio doesn&apos;t collect
              them rather than inventing data that would be lost on save.
            </p>
          </div>
        </div>
      </details>
    </div>
  );
}
