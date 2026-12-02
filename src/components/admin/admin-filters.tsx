"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";
import { SelectField, type SelectOption } from "@/components/ui/select-field";

export type AdminFilterSelect = {
  key: string;
  label: string;
  value: string;
  options: SelectOption[];
};

export function AdminFilters({
  basePath,
  searchValue,
  searchPlaceholder,
  selects = [],
  extraParams = {},
}: {
  basePath: string;
  searchValue: string;
  searchPlaceholder: string;
  selects?: AdminFilterSelect[];
  extraParams?: Record<string, string | undefined>;
}) {
  const router = useRouter();
  const [search, setSearch] = useState(searchValue);
  const [values, setValues] = useState<Record<string, string>>(
    Object.fromEntries(selects.map((select) => [select.key, select.value])),
  );

  const push = (nextSearch: string, nextValues: Record<string, string>) => {
    const params = new URLSearchParams();
    Object.entries(extraParams).forEach(([key, value]) => {
      if (value) params.set(key, value);
    });
    if (nextSearch.trim()) params.set("q", nextSearch.trim());
    Object.entries(nextValues).forEach(([key, value]) => {
      if (value && value !== "all") params.set(key, value);
    });
    const query = params.toString();
    router.push(`${basePath}${query ? `?${query}` : ""}`);
  };

  return (
    <div className="rounded-xl border border-border bg-card p-3">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          push(search, values);
        }}
        className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center"
      >
        <div className="relative min-w-0 flex-1 sm:min-w-[240px]">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            className="h-9 w-full rounded-lg border border-input bg-background pl-8 pr-8 text-xs text-foreground outline-none transition-colors focus:border-ring focus:ring-3 focus:ring-ring/15"
          />
          {search && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => {
                setSearch("");
                push("", values);
              }}
              className="absolute right-2 top-1/2 flex size-5 -translate-y-1/2 items-center justify-center rounded text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <X className="size-3" />
            </button>
          )}
        </div>

        {selects.map((select) => (
          <div key={select.key} className="w-full sm:w-[160px]">
            <SelectField
              value={values[select.key] || "all"}
              onValueChange={(next) => {
                const nextValues = { ...values, [select.key]: next };
                setValues(nextValues);
                push(search, nextValues);
              }}
              options={select.options}
              placeholder={select.label}
              ariaLabel={select.label}
              size="sm"
              className="border-input bg-background"
            />
          </div>
        ))}

        <button
          type="submit"
          className="inline-flex h-9 items-center justify-center rounded-lg bg-primary px-3 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90"
        >
          Search
        </button>
        {(search || Object.values(values).some((value) => value && value !== "all")) && (
          <button
            type="button"
            onClick={() => {
              setSearch("");
              const reset = Object.fromEntries(selects.map((select) => [select.key, "all"]));
              setValues(reset);
              push("", reset);
            }}
            className="inline-flex h-9 items-center rounded-lg px-2.5 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            Clear
          </button>
        )}
      </form>
    </div>
  );
}
