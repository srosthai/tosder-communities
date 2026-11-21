"use client";

import { useMemo, useState } from "react";
import { Filter, Search, SearchX, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { TemplateCard } from "@/components/template-card";
import {
  getCreator,
  money,
  provinces,
  templates,
  travelStyles,
  type TravelStyle,
} from "@/lib/data";
import { cn } from "@/lib/utils";

type SortKey = "newest" | "liked" | "budget" | "shortest";
type StyleFilter = "Any" | TravelStyle;

const sortLabels: Record<SortKey, string> = {
  newest: "Newest first",
  liked: "Most liked",
  budget: "Budget: low to high",
  shortest: "Shortest first",
};

const styleOptions: StyleFilter[] = ["Any", ...travelStyles];

function StyleChips({
  value,
  onChange,
}: {
  value: StyleFilter;
  onChange: (value: StyleFilter) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {styleOptions.map((style) => (
        <button
          key={style}
          type="button"
          onClick={() => onChange(style)}
          aria-pressed={value === style}
          className={cn(
            "h-8 rounded-full border px-3 text-xs font-medium transition-colors",
            value === style
              ? "border-teal/30 bg-teal-soft text-teal-deep"
              : "border-line bg-white text-stone hover:border-teal/30 hover:text-teal",
          )}
        >
          {style}
        </button>
      ))}
    </div>
  );
}

function FilterPanel({
  province,
  setProvince,
  maxDays,
  setMaxDays,
  maxBudget,
  setMaxBudget,
  style,
  setStyle,
  onClear,
}: {
  province: string;
  setProvince: (value: string) => void;
  maxDays: number;
  setMaxDays: (value: number) => void;
  maxBudget: number;
  setMaxBudget: (value: number) => void;
  style: StyleFilter;
  setStyle: (value: StyleFilter) => void;
  onClear: () => void;
}) {
  const provinceItems = useMemo(
    () => ({
      all: "All provinces",
      ...Object.fromEntries(provinces.map((item) => [item.slug, item.name])),
    }),
    [],
  );

  return (
    <div className="flex flex-col gap-7">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-ink">Filters</p>
        <button
          type="button"
          onClick={onClear}
          className="text-xs font-medium text-teal underline decoration-teal/25 underline-offset-4 transition-colors hover:decoration-teal"
        >
          Clear all
        </button>
      </div>

      <div>
        <Label
          htmlFor="province-filter"
          className="mb-2.5 block text-xs font-medium text-stone"
        >
          Province
        </Label>
        <Select
          value={province}
          onValueChange={(value) => setProvince(String(value))}
          items={provinceItems}
        >
          <SelectTrigger
            id="province-filter"
            className="h-10 w-full rounded-lg border-line bg-white px-3 text-sm"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent align="start">
            <SelectItem value="all">All provinces</SelectItem>
            {provinces.map((item) => (
              <SelectItem key={item.slug} value={item.slug}>
                {item.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div>
        <div className="mb-3 flex items-center justify-between gap-3">
          <Label className="text-xs font-medium text-stone">Trip length</Label>
          <span className="nums text-xs font-medium text-ink">
            {maxDays >= 7 ? "Any length" : `Up to ${maxDays} days`}
          </span>
        </div>
        <Slider
          min={1}
          max={7}
          step={1}
          value={[maxDays]}
          onValueChange={(value) => {
            const next = Array.isArray(value) ? value[0] : value;
            setMaxDays(next);
          }}
          aria-label="Maximum trip length in days"
          className="[&_[data-slot=slider-range]]:bg-teal [&_[data-slot=slider-thumb]]:border-teal [&_[data-slot=slider-thumb]]:size-4"
        />
        <div className="mt-2 flex justify-between text-[0.66rem] text-stone">
          <span>1 day</span>
          <span>7+ days</span>
        </div>
      </div>

      <div>
        <div className="mb-3 flex items-center justify-between gap-3">
          <Label className="text-xs font-medium text-stone">
            Budget per person
          </Label>
          <span className="nums text-xs font-medium text-ink">
            {maxBudget >= 500 ? "Any budget" : `Up to ${money(maxBudget)}`}
          </span>
        </div>
        <Slider
          min={50}
          max={500}
          step={10}
          value={[maxBudget]}
          onValueChange={(value) => {
            const next = Array.isArray(value) ? value[0] : value;
            setMaxBudget(next);
          }}
          aria-label="Maximum budget in US dollars"
          className="[&_[data-slot=slider-range]]:bg-teal [&_[data-slot=slider-thumb]]:border-teal [&_[data-slot=slider-thumb]]:size-4"
        />
        <div className="mt-2 flex justify-between text-[0.66rem] text-stone">
          <span>$50</span>
          <span>$500+</span>
        </div>
      </div>

      <div>
        <Label className="mb-2.5 block text-xs font-medium text-stone">
          Travel style
        </Label>
        <StyleChips value={style} onChange={setStyle} />
      </div>

      <p className="rounded-xl bg-sand-deep/70 p-3 text-xs leading-5 text-stone">
        Budgets are on-the-ground estimates per person, excluding flights.
        Always check current prices before you go.
      </p>
    </div>
  );
}

export function ExploreClient({ initialProvince }: { initialProvince?: string }) {
  const validInitialProvince = provinces.some(
    (province) => province.slug === initialProvince,
  )
    ? (initialProvince as string)
    : "all";

  const [query, setQuery] = useState("");
  const [province, setProvince] = useState(validInitialProvince);
  const [maxDays, setMaxDays] = useState(7);
  const [maxBudget, setMaxBudget] = useState(500);
  const [style, setStyle] = useState<StyleFilter>("Any");
  const [sort, setSort] = useState<SortKey>("newest");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const clearFilters = () => {
    setQuery("");
    setProvince("all");
    setMaxDays(7);
    setMaxBudget(500);
    setStyle("Any");
  };

  const activeFilterCount =
    (province !== "all" ? 1 : 0) +
    (maxDays < 7 ? 1 : 0) +
    (maxBudget < 500 ? 1 : 0) +
    (style !== "Any" ? 1 : 0) +
    (query.trim() ? 1 : 0);

  const results = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const filtered = templates.filter((template) => {
      const creator = getCreator(template.creatorId);
      const matchesQuery =
        !needle ||
        [
          template.title,
          template.province,
          template.summary,
          template.style,
          creator?.name ?? "",
          ...template.tags,
        ]
          .join(" ")
          .toLowerCase()
          .includes(needle);

      const matchesProvince =
        province === "all" || template.provinceSlug === province;
      const matchesDays = maxDays >= 7 || template.days <= maxDays;
      const matchesBudget = maxBudget >= 500 || template.budget <= maxBudget;
      const matchesStyle = style === "Any" || template.style === style;

      return (
        matchesQuery &&
        matchesProvince &&
        matchesDays &&
        matchesBudget &&
        matchesStyle
      );
    });

    return filtered.sort((a, b) => {
      if (sort === "liked") return b.likes - a.likes;
      if (sort === "budget") return a.budget - b.budget;
      if (sort === "shortest") return a.days - b.days;
      return Date.parse(b.createdAt) - Date.parse(a.createdAt);
    });
  }, [maxBudget, maxDays, province, query, sort, style]);

  const provinceName =
    province === "all"
      ? undefined
      : provinces.find((item) => item.slug === province)?.name;

  const filterProps = {
    province,
    setProvince,
    maxDays,
    setMaxDays,
    maxBudget,
    setMaxBudget,
    style,
    setStyle,
    onClear: clearFilters,
  };

  return (
    <div className="mx-auto w-full max-w-[1240px] px-5 pb-24 pt-10 sm:px-8 lg:pt-14">
      <div className="max-w-3xl">
        <h1 className="font-display text-[clamp(2.6rem,4.6vw,3.9rem)] leading-[1.02] text-ink">
          Find a route that fits.
        </h1>
        <p className="mt-4 max-w-xl text-[0.98rem] leading-7 text-stone">
          {provinceName
            ? `Routes through ${provinceName}, with the days, costs, and pace already worked out.`
            : "Search the whole country, or narrow it down by province, length, budget, and the way you like to travel."}
        </p>
      </div>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-stone" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search places, creators, or a feeling…"
            aria-label="Search routes"
            className="h-12 rounded-full border-line bg-white pl-11 pr-11 text-[0.95rem] shadow-soft focus-visible:border-teal/50"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-full text-stone transition-colors hover:bg-sand-deep hover:text-ink"
            >
              <X className="size-4" />
            </button>
          )}
        </div>

        <Sheet open={filtersOpen} onOpenChange={setFiltersOpen}>
          <SheetTrigger
            render={
              <Button
                variant="outline"
                className="h-12 gap-2 rounded-full border-line bg-white px-5 lg:hidden"
              >
                <Filter className="size-4" />
                Filters
                {activeFilterCount > 0 && (
                  <span className="nums flex size-5 items-center justify-center rounded-full bg-teal text-[0.65rem] text-white">
                    {activeFilterCount}
                  </span>
                )}
              </Button>
            }
          />
          <SheetContent side="bottom" className="max-h-[88dvh] overflow-y-auto p-0">
            <SheetHeader className="border-b border-line px-5 py-4">
              <SheetTitle className="text-left">Filter routes</SheetTitle>
            </SheetHeader>
            <div className="p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))]">
              <FilterPanel {...filterProps} />
              <Button
                className="mt-7 h-11 w-full rounded-full bg-gold font-semibold text-ink hover:bg-gold-dark"
                onClick={() => setFiltersOpen(false)}
              >
                Show {results.length} {results.length === 1 ? "route" : "routes"}
              </Button>
            </div>
          </SheetContent>
        </Sheet>

        <Select
          value={sort}
          onValueChange={(value) => setSort(value as SortKey)}
          items={sortLabels}
        >
          <SelectTrigger
            className="h-12 w-full rounded-full border-line bg-white px-4 text-sm shadow-soft sm:w-[210px]"
            aria-label="Sort routes"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent align="end">
            {(Object.keys(sortLabels) as SortKey[]).map((key) => (
              <SelectItem key={key} value={key}>
                {sortLabels[key]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[250px_1fr] lg:gap-12">
        <aside className="hidden lg:block">
          <div className="sticky top-24">
            <FilterPanel {...filterProps} />
          </div>
        </aside>

        <div>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
            <p className="nums text-sm text-stone">
              <span className="font-semibold text-ink">{results.length}</span>{" "}
              {results.length === 1 ? "route" : "routes"}
              {provinceName && <> in {provinceName}</>}
            </p>
            <div className="flex flex-wrap items-center gap-2">
              {provinceName && (
                <button
                  type="button"
                  onClick={() => setProvince("all")}
                  className="inline-flex h-7 items-center gap-1.5 rounded-full bg-teal-soft px-3 text-xs font-medium text-teal-deep"
                >
                  {provinceName}
                  <X className="size-3" />
                </button>
              )}
              {style !== "Any" && (
                <button
                  type="button"
                  onClick={() => setStyle("Any")}
                  className="inline-flex h-7 items-center gap-1.5 rounded-full bg-teal-soft px-3 text-xs font-medium text-teal-deep"
                >
                  {style}
                  <X className="size-3" />
                </button>
              )}
              {(maxDays < 7 || maxBudget < 500) && (
                <button
                  type="button"
                  onClick={() => {
                    setMaxDays(7);
                    setMaxBudget(500);
                  }}
                  className="inline-flex h-7 items-center gap-1.5 rounded-full bg-teal-soft px-3 text-xs font-medium text-teal-deep"
                >
                  {maxDays < 7 ? `${maxDays} days` : money(maxBudget)}
                  <X className="size-3" />
                </button>
              )}
            </div>
          </div>

          {results.length > 0 ? (
            <div className="grid gap-5 sm:grid-cols-2">
              {results.map((template) => (
                <TemplateCard key={template.id} template={template} />
              ))}
            </div>
          ) : (
            <div className="flex min-h-[380px] flex-col items-center justify-center rounded-2xl border border-dashed border-line bg-white/55 px-6 py-14 text-center">
              <SearchX className="size-8 text-stone/60" />
              <h2 className="mt-4 font-display text-2xl text-ink">
                No routes fit that yet.
              </h2>
              <p className="mt-2 max-w-sm text-sm leading-6 text-stone">
                Try a wider budget, one more day, or a different province. The
                atlas is small on purpose.
              </p>
              <Button
                className="mt-6 h-10 rounded-full bg-gold px-5 font-semibold text-ink hover:bg-gold-dark"
                onClick={clearFilters}
              >
                Clear filters
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
