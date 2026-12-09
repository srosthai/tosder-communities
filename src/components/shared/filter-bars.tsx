"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { SelectField } from "@/components/ui/select-field";
import { SearchableSelect } from "@/components/ui/searchable-select";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { TRAVEL_CATEGORIES } from "@/lib/types";
import { cn } from "@/lib/utils";

type TemplateFilterState = {
  q: string;
  province: string;
  category: string;
  maxDays: string;
  maxBudget: string;
  sort: string;
};

const durationOptions = [
  { value: "any", label: "Any duration" },
  { value: "1", label: "1 day" },
  { value: "2", label: "Up to 2 days" },
  { value: "3", label: "Up to 3 days" },
  { value: "5", label: "Up to 5 days" },
  { value: "7", label: "Up to 7 days" },
];

const budgetOptions = [
  { value: "any", label: "Any budget" },
  { value: "25", label: "Under $25" },
  { value: "50", label: "Under $50" },
  { value: "100", label: "Under $100" },
  { value: "200", label: "Under $200" },
  { value: "500", label: "Under $500" },
];

const sortOptions = [
  { value: "trending", label: "Trending" },
  { value: "most-used", label: "Most used" },
  { value: "most-liked", label: "Most liked" },
  { value: "latest", label: "Latest" },
];

function buildQuery(state: TemplateFilterState) {
  const params = new URLSearchParams();
  if (state.q.trim()) params.set("q", state.q.trim());
  if (state.province) params.set("province", state.province);
  if (state.category) params.set("category", state.category);
  if (state.maxDays) params.set("maxDays", state.maxDays);
  if (state.maxBudget) params.set("maxBudget", state.maxBudget);
  if (state.sort && state.sort !== "trending") params.set("sort", state.sort);
  const query = params.toString();
  return query ? `?${query}` : "";
}

function FilterIntro({ count }: { count: number }) {
  return (
    <div className="mb-3 flex items-center justify-between gap-3 px-1">
      <p className="inline-flex items-center gap-2 text-[0.65rem] font-bold uppercase tracking-[0.16em] text-foreground">
        <SlidersHorizontal className="size-3.5 text-travel-deep" />
        Refine the atlas
      </p>
      {count > 0 ? (
        <span className="rounded-full bg-lime px-2.5 py-1 text-[0.62rem] font-bold text-forest">
          {count} active
        </span>
      ) : (
        <span className="text-[0.65rem] text-muted-foreground">All routes</span>
      )}
    </div>
  );
}

function TemplateFilterFields({
  state,
  apply,
  provinces,
  categoryOptions,
  fullWidth = false,
}: {
  state: TemplateFilterState;
  apply: (patch: Partial<TemplateFilterState>) => void;
  provinces: string[];
  categoryOptions: { value: string; label: string }[];
  fullWidth?: boolean;
}) {
  return (
    <>
      <div className={cn("w-full", !fullWidth && "md:w-[11.5rem]")}>
        <SearchableSelect
          value={state.province || "all"}
          onValueChange={(next) => apply({ province: next === "all" ? "" : next })}
          options={[
            { value: "all", label: "All provinces" },
            ...provinces.map((province) => ({ value: province, label: province })),
          ]}
          placeholder="All provinces"
          searchPlaceholder="Search provinces…"
          ariaLabel="Filter by province"
        />
      </div>
      <div className={cn("w-full", !fullWidth && "md:w-[10rem]")}>
        <SelectField
          value={state.category || "all"}
          onValueChange={(next) => apply({ category: next === "all" ? "" : next })}
          options={categoryOptions}
          placeholder="All categories"
          ariaLabel="Filter by category"
        />
      </div>
      <div className={cn("w-full", !fullWidth && "md:w-[10rem]")}>
        <SelectField
          value={state.maxDays || "any"}
          onValueChange={(next) => apply({ maxDays: next === "any" ? "" : next })}
          options={durationOptions}
          placeholder="Any duration"
          ariaLabel="Filter by duration"
        />
      </div>
      <div className={cn("w-full", !fullWidth && "md:w-[9.5rem]")}>
        <SelectField
          value={state.maxBudget || "any"}
          onValueChange={(next) => apply({ maxBudget: next === "any" ? "" : next })}
          options={budgetOptions}
          placeholder="Any budget"
          ariaLabel="Filter by budget"
        />
      </div>
      <div className={cn("w-full", !fullWidth && "md:w-[9.5rem]")}>
        <SelectField
          value={state.sort}
          onValueChange={(next) => apply({ sort: next })}
          options={sortOptions}
          placeholder="Sort"
          ariaLabel="Sort templates"
        />
      </div>
    </>
  );
}

function ClearFiltersButton({
  onClick,
  fullWidth = false,
}: {
  onClick: () => void;
  fullWidth?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex h-11 items-center justify-center gap-1.5 rounded-full border border-border px-4 text-sm font-medium text-muted-foreground transition-colors hover:border-foreground/30 hover:bg-muted hover:text-foreground",
        fullWidth && "w-full",
      )}
    >
      <X className="size-4" />
      Clear filters
    </button>
  );
}

export function TemplateFilters({
  provinces,
  initial,
}: {
  provinces: string[];
  initial: TemplateFilterState;
}) {
  const router = useRouter();
  const [state, setState] = useState(initial);
  const [open, setOpen] = useState(false);

  const apply = (patch: Partial<TemplateFilterState>) => {
    const next = { ...state, ...patch };
    setState(next);
    router.push(`/templates${buildQuery(next)}`);
  };

  const clear = () => {
    const next: TemplateFilterState = {
      q: "",
      province: "",
      category: "",
      maxDays: "",
      maxBudget: "",
      sort: "trending",
    };
    setState(next);
    setOpen(false);
    router.push("/templates");
  };

  const clearField = (key: keyof TemplateFilterState) => {
    if (key === "sort") {
      apply({ sort: "trending" });
      return;
    }
    apply({ [key]: "" } as Partial<TemplateFilterState>);
  };

  const activeCount = [
    Boolean(state.q),
    Boolean(state.province),
    Boolean(state.category),
    Boolean(state.maxDays),
    Boolean(state.maxBudget),
    state.sort !== "trending",
  ].filter(Boolean).length;

  const categoryOptions = [
    { value: "all", label: "All categories" },
    ...TRAVEL_CATEGORIES.map((category) => ({ value: category, label: category })),
  ];

  const activeChips: Array<{ key: keyof TemplateFilterState; label: string }> = [];
  if (state.q) activeChips.push({ key: "q", label: `“${state.q}”` });
  if (state.province) activeChips.push({ key: "province", label: state.province });
  if (state.category) activeChips.push({ key: "category", label: state.category });
  if (state.maxDays) {
    activeChips.push({
      key: "maxDays",
      label:
        durationOptions.find((option) => option.value === state.maxDays)?.label ??
        `${state.maxDays} days`,
    });
  }
  if (state.maxBudget) {
    activeChips.push({
      key: "maxBudget",
      label:
        budgetOptions.find((option) => option.value === state.maxBudget)?.label ??
        `Under $${state.maxBudget}`,
    });
  }
  if (state.sort !== "trending") {
    activeChips.push({
      key: "sort",
      label:
        sortOptions.find((option) => option.value === state.sort)?.label ?? state.sort,
    });
  }

  return (
    <div className="rounded-[1.75rem] border border-border bg-card p-3 shadow-card sm:p-4">
      <div className="hidden sm:block">
        <FilterIntro count={activeCount} />
      </div>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          apply({});
        }}
        className="space-y-3"
      >
        <div className="flex gap-2">
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={state.q}
              onChange={(event) =>
                setState((current) => ({ ...current, q: event.target.value }))
              }
              placeholder="Search templates"
              aria-label="Search templates"
              className="h-11 rounded-xl border-input bg-background pl-10 pr-10 text-sm"
            />
            {state.q && (
              <button
                type="button"
                onClick={() => apply({ q: "" })}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>
          <button
            type="submit"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-colors hover:bg-primary/90 sm:w-auto sm:gap-2 sm:px-5"
            aria-label="Apply search"
          >
            <Search className="size-4 sm:hidden" />
            <span className="hidden text-sm font-semibold sm:inline">Search</span>
          </button>
        </div>

        <div className="hidden flex-wrap gap-2 md:flex">
          <TemplateFilterFields
            state={state}
            apply={apply}
            provinces={provinces}
            categoryOptions={categoryOptions}
          />
          {activeCount > 0 && <ClearFiltersButton onClick={clear} />}
        </div>

        {activeChips.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 md:hidden">
            {activeChips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={() => clearField(chip.key)}
                className="inline-flex min-w-0 max-w-[14rem] items-center gap-1 rounded-full bg-primary px-2.5 py-1.5 text-[0.62rem] font-semibold text-primary-foreground"
              >
                <span className="truncate">{chip.label}</span>
                <X className="size-3 shrink-0" />
              </button>
            ))}
            <button
              type="button"
              onClick={clear}
              className="px-1.5 py-1 text-[0.68rem] font-semibold text-foreground underline decoration-foreground/30 underline-offset-4"
            >
              Clear all
            </button>
          </div>
        )}

        <div className="md:hidden">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              render={
                <button
                  type="button"
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border border-border bg-card px-4 text-sm font-semibold text-foreground"
                >
                  <SlidersHorizontal className="size-4" />
                  Filters
                  {activeCount > 0 && (
                    <span className="rounded-full bg-lime px-2 py-0.5 text-[0.62rem] font-bold text-forest">
                      {activeCount}
                    </span>
                  )}
                </button>
              }
            />
            <SheetContent
              side="bottom"
              className="max-h-[88dvh] rounded-t-[2rem] border-t-0 bg-card p-0"
            >
              <SheetHeader className="border-b border-border px-5 pb-4 pr-14 pt-5">
                <SheetTitle className="text-left font-heading text-lg text-foreground">
                  Refine the atlas
                </SheetTitle>
                <p className="text-xs leading-5 text-muted-foreground">
                  Search by place, theme, or creator, then narrow by duration and
                  budget.
                </p>
              </SheetHeader>
              <div className="flex-1 overflow-y-auto px-5 pb-6 pt-4">
                <div className="grid gap-3">
                  <TemplateFilterFields
                    state={state}
                    apply={apply}
                    provinces={provinces}
                    categoryOptions={categoryOptions}
                    fullWidth
                  />
                </div>
                <div className="mt-5 flex flex-col gap-2">
                  {activeCount > 0 && (
                    <ClearFiltersButton onClick={clear} fullWidth />
                  )}
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="inline-flex h-11 items-center justify-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
                  >
                    Show routes
                  </button>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </form>
    </div>
  );
}

export function DestinationFilters({
  provinces,
  initial,
}: {
  provinces: string[];
  initial: { q: string; province: string; category: string };
}) {
  const router = useRouter();
  const [state, setState] = useState(initial);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const apply = (patch: Partial<typeof state>) => {
    const next = { ...state, ...patch };
    setState(next);
    const params = new URLSearchParams();
    if (next.q.trim()) params.set("q", next.q.trim());
    if (next.province) params.set("province", next.province);
    if (next.category) params.set("category", next.category);
    const query = params.toString();
    router.push(`/explore${query ? `?${query}` : ""}`);
  };

  const activeCount = [Boolean(state.q), Boolean(state.province), Boolean(state.category)].filter(
    Boolean,
  ).length;

  const categoryOptions = [
    { value: "all", label: "All categories" },
    ...TRAVEL_CATEGORIES.map((category) => ({ value: category, label: category })),
  ];

  const filterFields = (
    <>
      <div className="col-span-2 sm:col-span-1 lg:w-[12rem]">
        <SearchableSelect
          value={state.province || "all"}
          onValueChange={(next) => apply({ province: next === "all" ? "" : next })}
          options={[
            { value: "all", label: "All provinces" },
            ...provinces.map((province) => ({ value: province, label: province })),
          ]}
          placeholder="All provinces"
          searchPlaceholder="Search provinces…"
          ariaLabel="Filter by province"
        />
      </div>
      <div className="col-span-1 lg:w-[11rem]">
        <SelectField
          value={state.category || "all"}
          onValueChange={(next) => apply({ category: next === "all" ? "" : next })}
          options={categoryOptions}
          placeholder="All categories"
          ariaLabel="Filter by category"
        />
      </div>
      {activeCount > 0 && (
        <button
          type="button"
          onClick={() => {
            setState({ q: "", province: "", category: "" });
            router.push("/explore");
            setFiltersOpen(false);
          }}
          className="col-span-1 inline-flex h-11 items-center justify-center gap-1.5 rounded-full border border-border px-4 text-sm font-medium text-muted-foreground transition-colors hover:border-foreground/30 hover:bg-muted hover:text-foreground lg:col-span-2"
        >
          <X className="size-4" />
          Clear
        </button>
      )}
    </>
  );

  return (
    <div className="rounded-[1.5rem] border border-border bg-card p-3 sm:rounded-[1.75rem] sm:p-4">
      <div className="hidden sm:block">
        <FilterIntro count={activeCount} />
      </div>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          apply({});
        }}
        className="flex flex-col gap-2 sm:gap-3"
      >
        <div className="flex gap-2">
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={state.q}
              onChange={(event) =>
                setState((current) => ({ ...current, q: event.target.value }))
              }
              placeholder="Search a destination or province"
              aria-label="Search destinations"
              className="h-11 rounded-xl border-input bg-background pl-10 pr-3 text-sm"
            />
          </div>
          <button
            type="submit"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-colors hover:bg-primary/90 sm:w-auto sm:gap-2 sm:px-5"
            aria-label="Search destinations"
          >
            <Search className="size-4 sm:hidden" />
            <span className="hidden text-sm font-semibold sm:inline">Search</span>
          </button>
        </div>
        <div className="hidden grid-cols-2 gap-2 sm:grid sm:grid-cols-3 lg:flex">
          {filterFields}
        </div>
        <button
          type="button"
          onClick={() => setFiltersOpen(true)}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-border bg-card px-4 text-sm font-semibold text-foreground sm:hidden"
        >
          <SlidersHorizontal className="size-4" />
          Filters
          {activeCount > 0 && (
            <span className="rounded-full bg-lime px-2 py-0.5 text-[0.62rem] font-bold text-forest">
              {activeCount}
            </span>
          )}
        </button>
      </form>
      <Sheet open={filtersOpen} onOpenChange={setFiltersOpen}>
        <SheetContent side="bottom" showCloseButton={false} className="max-h-[88dvh] rounded-t-[2rem] border-t-0 bg-card p-0 pb-[env(safe-area-inset-bottom)]">
          <SheetHeader className="border-b border-border px-5 pb-4 pt-5 text-left">
            <SheetTitle className="font-heading text-lg text-foreground">Filter places</SheetTitle>
            <p className="text-sm leading-5 text-muted-foreground">Narrow by province or travel style.</p>
          </SheetHeader>
          <div className="overflow-y-auto px-5 py-4">
            <div className="flex flex-col gap-3">{filterFields}</div>
            <button
              type="button"
              onClick={() => setFiltersOpen(false)}
              className="mt-4 inline-flex h-11 w-full items-center justify-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground"
            >
              Show destinations
            </button>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}

export function HomeSearchBar({ provinces }: { provinces: string[] }) {
  const [province, setProvince] = useState("all");
  return (
    <form
      action="/templates"
      method="get"
      className="flex flex-col gap-2 rounded-[1.75rem] border border-border bg-card p-2 shadow-float sm:flex-row sm:items-center"
    >
      <input type="hidden" name="province" value={province === "all" ? "" : province} />
      <div className="relative min-w-0 flex-1">
        <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          name="q"
          placeholder="Where do you want to go?"
          aria-label="Search destinations and templates"
          className="h-11 rounded-2xl border-0 bg-transparent pl-11 pr-3 text-sm shadow-none focus-visible:ring-0"
        />
      </div>
      <div className="w-full sm:w-48">
        <SearchableSelect
          value={province}
          onValueChange={setProvince}
          options={[
            { value: "all", label: "All Cambodia" },
            ...provinces.map((item) => ({ value: item, label: item })),
          ]}
          placeholder="All Cambodia"
          searchPlaceholder="Search provinces…"
          ariaLabel="Province"
          className="border-border bg-muted"
        />
      </div>
      <button
        type="submit"
        className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
      >
        Explore trips
        <Search className="size-4" />
      </button>
    </form>
  );
}
