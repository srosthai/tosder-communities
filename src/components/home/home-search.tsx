"use client";

import { useState } from "react";
import { ArrowRight, Search } from "lucide-react";
import { SearchableSelect } from "@/components/ui/searchable-select";
import { SelectField } from "@/components/ui/select-field";
import { TRAVEL_CATEGORIES } from "@/lib/types";

export function HomeSearch({
  provinces,
  province: provinceProp,
  onProvinceChange,
}: {
  provinces: string[];
  province?: string;
  onProvinceChange?: (province: string) => void;
}) {
  const [localProvince, setLocalProvince] = useState("all");
  const [category, setCategory] = useState("all");
  const province = provinceProp ?? localProvince;

  function setProvince(next: string) {
    if (provinceProp === undefined) setLocalProvince(next);
    onProvinceChange?.(next);
  }

  return (
    <form
      action="/templates"
      method="get"
      role="search"
      aria-label="Search destinations, templates, and creators"
      className="mt-5"
    >
      <input
        type="hidden"
        name="province"
        value={province === "all" ? "" : province}
      />
      <input
        type="hidden"
        name="category"
        value={category === "all" ? "" : category}
      />

      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,0.82fr)_minmax(0,0.78fr)_auto]">
        <div className="col-span-2 flex h-12 items-center gap-2 rounded-2xl border border-border bg-muted p-1.5 transition-colors focus-within:border-ring/50 focus-within:ring-2 focus-within:ring-ring/20 lg:col-span-1">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-lime text-forest">
            <Search className="size-4" aria-hidden />
          </span>
          <label htmlFor="home-search-q" className="sr-only">
            Search a destination, template, or creator
          </label>
          <input
            id="home-search-q"
            name="q"
            type="search"
            placeholder="Search a destination, template, or creator"
            autoComplete="off"
            className="h-full min-w-0 flex-1 bg-transparent pr-2 text-sm text-foreground outline-none placeholder:text-muted-foreground"
          />
        </div>

        <div className="min-w-0">
          <SearchableSelect
            value={province}
            onValueChange={setProvince}
            options={[
              { value: "all", label: "All provinces" },
              ...provinces.map((item) => ({ value: item, label: item })),
            ]}
            placeholder="All provinces"
            searchPlaceholder="Search provinces…"
            ariaLabel="Filter by province"
            className="!h-12 rounded-2xl border-border bg-background text-sm"
          />
        </div>

        <div className="min-w-0">
          <SelectField
            value={category}
            onValueChange={setCategory}
            options={[
              { value: "all", label: "All categories" },
              ...TRAVEL_CATEGORIES.map((item) => ({ value: item, label: item })),
            ]}
            placeholder="All categories"
            ariaLabel="Filter by category"
            className="!h-12 rounded-2xl border-border bg-background text-sm"
          />
        </div>

        <button
          type="submit"
          className="col-span-2 inline-flex h-12 items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors duration-200 hover:bg-primary/90 lg:col-span-1"
        >
          Search
          <ArrowRight className="size-4" aria-hidden />
        </button>
      </div>
    </form>
  );
}
