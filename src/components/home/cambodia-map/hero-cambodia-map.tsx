"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ChevronDown, MapPin, Search, Star, X } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import type { HeroProvince } from "@/db/queries";
import {
  CAMBODIA_MAP_HEIGHT,
  CAMBODIA_MAP_WIDTH,
  type CambodiaShape,
} from "@/lib/geography/cambodia-map-types";


function formatCount(value: number) {
  return value.toLocaleString("en-US");
}

function ProvinceFacts({ province }: { province: HeroProvince }) {
  if (!province.published) {
    return (
      <p className="text-sm leading-6 text-muted-foreground">
        This province outline is on the map, but its public page is not available yet.
      </p>
    );
  }

  return (
    <>
      <p className="line-clamp-3 text-sm leading-6 text-muted-foreground">
        {province.description || "A province of Cambodia, ready for a community route."}
      </p>
      <dl className="mt-3 grid grid-cols-3 gap-2 border-t border-border pt-3">
        <div>
          <dt className="text-[0.58rem] font-bold uppercase tracking-[0.12em] text-muted-foreground">Places</dt>
          <dd className="mt-1 font-heading text-sm font-semibold text-foreground">{formatCount(province.destinationCount)}</dd>
        </div>
        <div>
          <dt className="text-[0.58rem] font-bold uppercase tracking-[0.12em] text-muted-foreground">Templates</dt>
          <dd className="mt-1 font-heading text-sm font-semibold text-foreground">{formatCount(province.templateCount)}</dd>
        </div>
        <div>
          <dt className="text-[0.58rem] font-bold uppercase tracking-[0.12em] text-muted-foreground">Uses</dt>
          <dd className="mt-1 font-heading text-sm font-semibold text-foreground">{formatCount(province.qualifiedUseCount)}</dd>
        </div>
      </dl>
      {province.templateCount === 0 && (
        <p className="mt-2 text-xs text-muted-foreground">No community routes yet.</p>
      )}
    </>
  );
}

function ProvinceActions({ province }: { province: HeroProvince }) {
  if (!province.published) return null;
  const templatesHref = `/templates?province=${encodeURIComponent(province.name)}`;
  return (
    <div className="mt-4 flex items-center justify-between gap-3">
      <Link
        href={`/destinations/${province.slug}`}
        className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-lime px-4 text-sm font-semibold text-forest transition-colors hover:bg-lime-deep"
      >
        Explore
        <ArrowUpRight className="size-3.5" aria-hidden />
      </Link>
      <Link
        href={templatesHref}
        className="inline-flex h-10 items-center justify-center rounded-full border border-border px-4 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
      >
        Browse
      </Link>
    </div>
  );
}

function ProvinceCopy({ province }: { province: HeroProvince }) {
  return (
    <div className="min-w-0">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 font-heading text-lg font-semibold tracking-[-0.03em] text-foreground">
            <MapPin className="size-4 shrink-0 text-travel-deep" aria-hidden />
            <span className="truncate">{province.name}</span>
          </p>
          {province.nameKm && (
            <p className="mt-0.5 font-khmer text-xs text-muted-foreground">{province.nameKm}</p>
          )}
        </div>
        {province.region && (
          <span className="shrink-0 rounded-full border border-border bg-muted px-2 py-1 text-[0.58rem] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
            {province.region}
          </span>
        )}
      </div>
      {province.featured && (
        <p className="mt-2 inline-flex items-center gap-1 text-[0.62rem] font-semibold uppercase tracking-[0.12em] text-travel-deep">
          <Star className="size-3 fill-lime text-lime" aria-hidden />
          Featured
        </p>
      )}
      <div className="mt-3">
        <ProvinceFacts province={province} />
      </div>
      <ProvinceActions province={province} />
    </div>
  );
}

export function HeroCambodiaMap({
  shapes,
  provinces,
  selectedSlug,
  onSelect,
}: {
  shapes: CambodiaShape[];
  provinces: HeroProvince[];
  selectedSlug: string | null;
  onSelect: (slug: string | null) => void;
}) {
  const [hovered, setHovered] = useState<string | null>(null);
  const [mobile, setMobile] = useState(false);
  const [choosing, setChoosing] = useState(false);
  const [provinceQuery, setProvinceQuery] = useState("");

  const bySlug = useMemo(() => new Map(provinces.map((province) => [province.slug, province])), [provinces]);
  const selected = selectedSlug ? bySlug.get(selectedSlug) ?? null : null;
  const selectedShape = shapes.find((shape) => shape.slug === selectedSlug) ?? null;

  useEffect(() => {
    const query = window.matchMedia("(max-width: 1023px)");
    const update = () => setMobile(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onSelect(null);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onSelect]);

  function choose(slug: string) {
    onSelect(selectedSlug === slug ? null : slug);
  }

  const popupStyle = selectedShape
    ? {
        left: selectedShape.cx < CAMBODIA_MAP_WIDTH * 0.58
          ? `clamp(0.5rem, ${(selectedShape.cx / CAMBODIA_MAP_WIDTH) * 100 + 6}%, calc(100% - 18.5rem))`
          : undefined,
        right: selectedShape.cx >= CAMBODIA_MAP_WIDTH * 0.58
          ? `clamp(0.5rem, ${100 - (selectedShape.cx / CAMBODIA_MAP_WIDTH) * 100 + 4}%, calc(100% - 18.5rem))`
          : undefined,
        top: `clamp(0.5rem, ${(selectedShape.cy / CAMBODIA_MAP_HEIGHT) * 72}%, calc(100% - 24rem))`,
      }
    : undefined;

  return (
    <div data-hero-visual className="relative">
      <div className="relative mx-auto w-full max-w-[640px]">
        <svg
          viewBox={`0 0 ${CAMBODIA_MAP_WIDTH} ${CAMBODIA_MAP_HEIGHT}`}
          role="group"
          aria-label="Interactive map of Cambodia’s 25 provinces"
          className="mx-auto block h-auto w-full max-w-[720px]"
          onClick={(event) => {
            if (event.target === event.currentTarget) onSelect(null);
          }}
        >

          {shapes.map((shape, index) => {
            const province = bySlug.get(shape.slug);
            const isSelected = shape.slug === selectedSlug;
            const isHovered = shape.slug === hovered;
            const label = province?.name ?? shape.name;
            return (
              <g key={shape.slug}>
                <path
                  d={shape.d}
                  tabIndex={0}
                  role="button"
                  aria-pressed={isSelected}
                  aria-label={province?.published === false ? `${label}, not published` : label}
                  data-selected={isSelected ? "true" : "false"}
                  data-hover={isHovered && !isSelected ? "true" : "false"}
                  data-alt={index % 2 === 0 ? "true" : "false"}
                  className="hero-province cursor-pointer outline-none transition-[fill,stroke] duration-200 motion-reduce:transition-none"
                  onMouseEnter={() => setHovered(shape.slug)}
                  onMouseLeave={() => setHovered((current) => (current === shape.slug ? null : current))}
                  onFocus={() => setHovered(shape.slug)}
                  onBlur={() => setHovered((current) => (current === shape.slug ? null : current))}
                  onClick={(event) => {
                    event.stopPropagation();
                    choose(shape.slug);
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      choose(shape.slug);
                    }
                  }}
                />
                {province?.featured && (
                  <circle cx={shape.cx} cy={shape.cy} r="4.5" className="fill-lime stroke-forest" strokeWidth="1.5" aria-hidden />
                )}
                {(!shape.small || shape.external || isSelected) && (
                  <text
                    x={shape.labelX}
                    y={shape.labelY}
                    textAnchor={shape.labelAnchor}
                    className="hero-map-label pointer-events-none font-heading text-[11px] font-semibold"
                    data-selected={isSelected ? "true" : "false"}
                  >
                    {label.includes(" ") && label.length > 12 ? (
                      <>
                        <tspan x={shape.labelX} dy="-0.35em">{label.split(" ").slice(0, -1).join(" ")}</tspan>
                        <tspan x={shape.labelX} dy="1.15em">{label.split(" ").slice(-1)}</tspan>
                      </>
                    ) : (
                      label
                    )}
                  </text>
                )}
                {shape.external && (
                  <line
                    x1={shape.cx}
                    y1={shape.cy}
                    x2={shape.labelX + (shape.labelAnchor === "end" ? -4 : 4)}
                    y2={shape.labelY - 4}
                    className="stroke-forest/40 dark:stroke-cream/40"
                    strokeWidth="1"
                    aria-hidden
                  />
                )}
              </g>
            );
          })}
          {hovered && hovered !== selectedSlug && (
            <g className="pointer-events-none lg:hidden" aria-hidden>
              <text
                x={shapes.find((shape) => shape.slug === hovered)?.cx ?? 0}
                y={(shapes.find((shape) => shape.slug === hovered)?.cy ?? 0) - 12}
                textAnchor="middle"
                className="fill-foreground font-heading text-[12px] font-semibold dark:fill-cream"
              >
                {bySlug.get(hovered)?.name}
              </text>
            </g>
          )}
        </svg>

        {selected && !mobile && (
          <article
            className="absolute z-20 hidden w-[18rem] overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-float lg:block"
            style={popupStyle}
          >
            <div className="relative h-28 bg-muted">
              {selected.coverImageUrl ? (
                <Image
                  src={selected.coverImageUrl}
                  alt=""
                  fill
                  sizes="288px"
                  className="object-cover"
                  unoptimized={selected.coverImageUrl.startsWith("/api/media/")}
                />
              ) : (
                <div className="flex h-full items-center justify-center bg-secondary text-travel-deep">
                  <MapPin className="size-6" aria-hidden />
                </div>
              )}
              <button
                type="button"
                onClick={() => onSelect(null)}
                className="absolute right-2 top-2 flex size-8 items-center justify-center rounded-full bg-card/90 text-foreground"
                aria-label="Close province details"
              >
                <X className="size-4" />
              </button>
            </div>
            <div className="p-3.5">
              <ProvinceCopy province={selected} />
            </div>
          </article>
        )}
      </div>

      <p className="mt-3 text-center text-xs font-medium text-foreground/75 dark:text-cream/75">
        Select a province on the map to see its details.
      </p>

      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => { setProvinceQuery(""); setChoosing(true); }}
        className="mx-auto mt-3 flex h-12 w-full max-w-sm items-center gap-3 rounded-xl border border-border bg-card px-4 text-left text-sm font-semibold text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring lg:hidden"
      >
        <MapPin aria-hidden className="size-4 text-muted-foreground" />
        <span className="flex-1">{selected?.name ?? "Choose a province"}</span>
        <ChevronDown aria-hidden className="size-4 text-muted-foreground" />
      </button>

      <Sheet open={choosing || Boolean(selected && mobile)} onOpenChange={(open) => {
        if (!open) { setChoosing(false); setProvinceQuery(""); onSelect(null); }
      }}>
        <SheetContent side="bottom" showCloseButton={false} className="max-h-[85vh] gap-0 overflow-hidden rounded-t-2xl border-0 p-0 pb-[env(safe-area-inset-bottom)]">
          {choosing ? (
            <>
              <SheetHeader className="border-b border-border px-5 pb-4 pt-5 text-left">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <SheetTitle>Choose a province</SheetTitle>
                    <SheetDescription className="mt-1">Find a place to explore on the map.</SheetDescription>
                  </div>
                  <button type="button" onClick={() => setChoosing(false)} aria-label="Close province selector" className="flex size-11 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-muted">
                    <X aria-hidden className="size-5" />
                  </button>
                </div>
                <div className="relative mt-4">
                  <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="search"
                    value={provinceQuery}
                    onChange={(event) => setProvinceQuery(event.target.value)}
                    placeholder="Search provinces"
                    aria-label="Search provinces"
                    className="h-12 w-full rounded-xl border border-border bg-muted pl-10 pr-4 text-base text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </div>
              </SheetHeader>
              <div className="min-h-0 overflow-y-auto overscroll-contain px-5 py-2">
                {provinces.filter((province) => province.name.toLocaleLowerCase().includes(provinceQuery.trim().toLocaleLowerCase())).map((province) => (
                  <button
                    key={province.slug}
                    type="button"
                    onClick={() => { setChoosing(false); setProvinceQuery(""); onSelect(province.slug); }}
                    className="flex min-h-12 w-full items-center justify-between gap-3 border-b border-border py-3 text-left text-sm font-medium text-foreground last:border-0 hover:text-travel-deep focus-visible:outline-2 focus-visible:outline-ring"
                  >
                    <span>{province.name}</span>
                    {province.nameKm && <span className="font-khmer text-xs text-muted-foreground">{province.nameKm}</span>}
                  </button>
                ))}
                {!provinces.some((province) => province.name.toLocaleLowerCase().includes(provinceQuery.trim().toLocaleLowerCase())) && (
                  <p className="py-8 text-center text-sm text-muted-foreground">No provinces found. Try another search.</p>
                )}
              </div>
            </>
          ) : selected && (
            <>
              <div className="relative h-48 w-full shrink-0 bg-muted">
                {selected.coverImageUrl ? (
                  <Image
                    src={selected.coverImageUrl}
                    alt=""
                    fill
                    sizes="100vw"
                    className="object-cover"
                    unoptimized={selected.coverImageUrl.startsWith("/api/media/")}
                  />
                ) : null}
                <div className="absolute inset-x-0 top-2 flex justify-center" aria-hidden>
                  <span className="h-1.5 w-10 rounded-full bg-white/80" />
                </div>
                <button
                  type="button"
                  onClick={() => onSelect(null)}
                  className="absolute right-3 top-3 flex size-11 items-center justify-center rounded-full bg-card/90 text-foreground"
                  aria-label="Close province details"
                >
                  <X className="size-4" />
                </button>
              </div>
              <SheetHeader className="px-4 pt-4 text-left">
                <SheetTitle>{selected.name}</SheetTitle>
                <SheetDescription>
                  {selected.nameKm || selected.region || "Cambodia"}
                </SheetDescription>
              </SheetHeader>
              <div className="px-4 pb-2">
                <ProvinceFacts province={selected} />
                <ProvinceActions province={selected} />
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}

export function heroProvinceName(provinces: HeroProvince[], slug: string | null) {
  if (!slug) return "all";
  return provinces.find((province) => province.slug === slug)?.name ?? "all";
}

export function slugForProvinceName(provinces: HeroProvince[], name: string) {
  return provinces.find((province) => province.name === name)?.slug ?? null;
}
