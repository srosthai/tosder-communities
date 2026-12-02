"use client";

/* eslint-disable react-hooks/set-state-in-effect -- the command palette intentionally resets query/results/active index when it opens, clears, or receives new results */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  Bookmark,
  Compass,
  Loader2,
  MapPin,
  Plus,
  Route,
  Search,
  UserRound,
  X,
  Users,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

type DestinationResult = {
  id: string;
  name: string;
  slug: string;
  province: string;
  category: string;
  coverImageUrl: string;
};

type TemplateResult = {
  id: string;
  title: string;
  slug: string;
  province: string;
  category: string;
  durationDays: number;
  coverImageUrl: string;
  creatorName: string;
};

type CreatorResult = {
  id: string;
  displayName: string;
  avatarUrl: string | null;
  bio: string;
  templateCount: number;
};

type SearchResults = {
  destinations: DestinationResult[];
  templates: TemplateResult[];
  creators: CreatorResult[];
};

type SearchItem = {
  id: string;
  group: "Go to" | "Destinations" | "Templates" | "Creators";
  label: string;
  sublabel?: string;
  href: string;
  image?: string | null;
  icon?: typeof Compass;
};

const EMPTY_RESULTS: SearchResults = {
  destinations: [],
  templates: [],
  creators: [],
};

const QUICK_LINKS: SearchItem[] = [
  {
    id: "page-explore",
    group: "Go to",
    label: "Explore destinations",
    sublabel: "The Cambodian atlas",
    href: "/explore",
    icon: Compass,
  },
  {
    id: "page-templates",
    group: "Go to",
    label: "Travel templates",
    sublabel: "Routes from the community",
    href: "/templates",
    icon: Route,
  },
  {
    id: "page-community",
    group: "Go to",
    label: "Community",
    sublabel: "Creators and rankings",
    href: "/leaderboard",
    icon: Users,
  },
  {
    id: "page-create",
    group: "Go to",
    label: "Create a template",
    sublabel: "Share a route you know",
    href: "/templates/create",
    icon: Plus,
  },
  {
    id: "page-trips",
    group: "Go to",
    label: "My trips",
    sublabel: "Saved and copied plans",
    href: "/my-trips",
    icon: Bookmark,
  },
];



export function GlobalSearch() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResults>(EMPTY_RESULTS);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (
        (event.metaKey || event.ctrlKey) &&
        event.key.toLowerCase() === "k"
      ) {
        event.preventDefault();
        setOpen((current) => !current);
      }
    }

    function onOpenSearch() {
      setOpen(true);
    }

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("tosder:open-search", onOpenSearch);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("tosder:open-search", onOpenSearch);
    };
  }, []);

  useEffect(() => {
    if (!open) {
      setQuery("");
      setResults(EMPTY_RESULTS);
      setLoading(false);
      setError(false);
      setActiveIndex(0);
      return;
    }

    const timer = window.setTimeout(() => inputRef.current?.focus(), 40);
    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const trimmed = query.trim();
    if (!trimmed) {
      setResults(EMPTY_RESULTS);
      setLoading(false);
      setError(false);
      return;
    }

    const controller = new AbortController();
    setLoading(true);
    setError(false);

    const timer = window.setTimeout(async () => {
      try {
        const response = await fetch(
          `/api/search?q=${encodeURIComponent(trimmed)}`,
          { signal: controller.signal },
        );
        if (!response.ok) throw new Error("Search failed");
        const data = (await response.json()) as SearchResults;
        if (!controller.signal.aborted) {
          setResults({
            destinations: data.destinations ?? [],
            templates: data.templates ?? [],
            creators: data.creators ?? [],
          });
        }
      } catch (fetchError) {
        if (controller.signal.aborted) return;
        console.error(fetchError);
        setError(true);
        setResults(EMPTY_RESULTS);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 180);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [open, query, retryKey]);

  const items = useMemo<SearchItem[]>(() => {
    if (!query.trim()) return QUICK_LINKS;

    const destinationItems: SearchItem[] = results.destinations.map(
      (destination) => ({
        id: `destination-${destination.id}`,
        group: "Destinations",
        label: destination.name,
        sublabel: `${destination.province} · ${destination.category}`,
        href: `/destinations/${destination.slug}`,
        image: destination.coverImageUrl,
        icon: MapPin,
      }),
    );

    const templateItems: SearchItem[] = results.templates.map((template) => ({
      id: `template-${template.id}`,
      group: "Templates",
      label: template.title,
      sublabel: `${template.province} · ${template.durationDays} ${
        template.durationDays === 1 ? "day" : "days"
      } · by ${template.creatorName}`,
      href: `/templates/${template.slug}`,
      image: template.coverImageUrl,
      icon: Route,
    }));

    const creatorItems: SearchItem[] = results.creators.map((creator) => ({
      id: `creator-${creator.id}`,
      group: "Creators",
      label: creator.displayName,
      sublabel: `${creator.templateCount} published ${
        creator.templateCount === 1 ? "route" : "routes"
      }`,
      href: `/creators/${creator.id}`,
      image: creator.avatarUrl,
      icon: UserRound,
    }));

    return [...destinationItems, ...templateItems, ...creatorItems];
  }, [query, results]);

  useEffect(() => {
    setActiveIndex(0);
  }, [items.length, query]);

  useEffect(() => {
    if (!open) return;
    const active = document.getElementById(`global-search-item-${activeIndex}`);
    active?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, open]);

  const navigate = useCallback(
    (href: string) => {
      setOpen(false);
      router.push(href);
    },
    [router],
  );

  const handleInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (items.length > 0) {
        setActiveIndex((current) => (current + 1) % items.length);
      }
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (items.length > 0) {
        setActiveIndex(
          (current) => (current - 1 + items.length) % items.length,
        );
      }
    } else if (event.key === "Enter") {
      event.preventDefault();
      const item = items[activeIndex];
      if (item) navigate(item.href);
    }
  };

  const hasResults = items.length > 0;
  const showEmpty = query.trim() && !loading && !error && !hasResults;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Search TosDer (Command K)"
        title="Search destinations, templates, creators (⌘K)"
        className="flex size-10 items-center justify-center rounded-full text-foreground/70 transition-colors hover:bg-muted hover:text-foreground"
      >
        <Search className="size-[18px]" />
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          showCloseButton={false}
          className="top-[12%] max-w-[640px] translate-y-0 gap-0 overflow-hidden p-0"
        >
          <DialogTitle className="sr-only">Search TosDer</DialogTitle>
          <DialogDescription className="sr-only">
            Search destinations, travel templates, and creators across TosDer.
          </DialogDescription>

          <div className="flex items-center gap-3 border-b border-border px-4">
            <Search
              className="size-4 shrink-0 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              ref={inputRef}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={handleInputKeyDown}
              placeholder="Search destinations, templates, creators…"
              aria-label="Search destinations, templates, and creators"
              aria-controls="global-search-results"
              aria-activedescendant={
                hasResults ? `global-search-item-${activeIndex}` : undefined
              }
              aria-expanded={open}
              aria-haspopup="listbox"
              role="combobox"
              autoComplete="off"
              className="h-14 min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
            />
            <kbd className="hidden shrink-0 rounded-md border border-border bg-muted px-1.5 py-0.5 text-[0.6rem] font-medium text-muted-foreground sm:block">
              ESC
            </kbd>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close search"
              className="flex size-8 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>

          <div
            id="global-search-results"
            role="listbox"
            aria-label="Search results"
            className="max-h-[min(58vh,430px)] overflow-y-auto p-2"
          >
            {!query.trim() && (
              <p className="px-3 py-2 text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                Go to
              </p>
            )}

            {items.map((item, index) => {
              const Icon = item.icon ?? Compass;
              const isActive = index === activeIndex;
              return (
                <button
                  key={item.id}
                  id={`global-search-item-${index}`}
                  type="button"
                  role="option"
                  aria-selected={isActive}
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => navigate(item.href)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left transition-colors",
                    isActive
                      ? "bg-muted text-foreground"
                      : "text-foreground/85 hover:bg-muted/60",
                  )}
                >
                  <span className="relative flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-md bg-muted text-muted-foreground">
                    {item.image ? (
                      <Image
                        src={item.image}
                        alt=""
                        fill
                        sizes="36px"
                        className="object-cover"
                      />
                    ) : (
                      <Icon className="size-4" aria-hidden="true" />
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">
                      {item.label}
                    </span>
                    {item.sublabel && (
                      <span className="mt-0.5 block truncate text-[0.7rem] text-muted-foreground">
                        {item.sublabel}
                      </span>
                    )}
                  </span>
                  <span
                    className={cn(
                      "shrink-0 text-muted-foreground transition-opacity",
                      isActive ? "opacity-100" : "opacity-0",
                    )}
                    aria-hidden="true"
                  >
                    <ArrowUpRight className="size-4" />
                  </span>
                </button>
              );
            })}

            {loading && (
              <div className="space-y-1 px-1 py-2" aria-live="polite">
                {[0, 1, 2].map((row) => (
                  <div
                    key={row}
                    className="flex items-center gap-3 rounded-lg px-2.5 py-2"
                  >
                    <span className="size-9 shrink-0 animate-pulse rounded-md bg-muted" />
                    <span className="flex-1 space-y-1.5">
                      <span className="block h-2.5 w-1/3 animate-pulse rounded bg-muted" />
                      <span className="block h-2 w-1/2 animate-pulse rounded bg-muted" />
                    </span>
                  </div>
                ))}
                <span className="sr-only">Searching</span>
              </div>
            )}

            {!query.trim() && (
              <p className="px-3 py-3 text-xs leading-5 text-muted-foreground">
                Try “Angkor Wat”, “Kampot”, or “food”.
              </p>
            )}

            {showEmpty && (
              <div className="px-4 py-10 text-center">
                <p className="font-heading text-sm font-semibold text-foreground">
                  No matches for “{query.trim()}”.
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Try a place, province, category, or creator.
                </p>
              </div>
            )}

            {error && (
              <div className="px-4 py-10 text-center">
                <p className="font-heading text-sm font-semibold text-foreground">
                  Search is unavailable right now.
                </p>
                <button
                  type="button"
                  onClick={() => setRetryKey((key) => key + 1)}
                  className="mt-3 inline-flex h-9 items-center gap-1.5 rounded-full bg-foreground px-4 text-xs font-semibold text-background hover:opacity-90"
                >
                  <Loader2 className="size-3.5" aria-hidden="true" />
                  Try again
                </button>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-border px-4 py-2.5 text-[0.65rem] text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <kbd className="rounded border border-border bg-muted px-1 py-0.5">↑</kbd>
              <kbd className="rounded border border-border bg-muted px-1 py-0.5">↓</kbd>
              to navigate
            </span>
            <span className="inline-flex items-center gap-1.5">
              <kbd className="rounded border border-border bg-muted px-1 py-0.5">↵</kbd>
              open
              <span className="mx-1 opacity-40">·</span>
              <kbd className="rounded border border-border bg-muted px-1 py-0.5">esc</kbd>
              close
            </span>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

export function GlobalSearchButton({ onClick }: { onClick?: () => void }) {
  return (
    <button
      type="button"
      onClick={() => {
        onClick?.();
        window.dispatchEvent(new Event("tosder:open-search"));
      }}
      className="inline-flex h-11 items-center justify-between rounded-full border border-border bg-card px-4 text-sm font-semibold text-foreground"
    >
      <span className="inline-flex items-center gap-2">
        <Search className="size-4" />
        Search the atlas
      </span>
      <ArrowUpRight className="size-4" />
    </button>
  );
}
