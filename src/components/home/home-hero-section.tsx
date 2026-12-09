"use client";

import Image from "next/image";
import { useState, type ReactNode } from "react";
import { HomeSearch } from "@/components/home/home-search";
import {
  HeroCambodiaMap,
  heroProvinceName,
  slugForProvinceName,
} from "@/components/home/cambodia-map/hero-cambodia-map";
import type { HeroProvince } from "@/db/queries";
import type { CambodiaShape } from "@/lib/geography/cambodia-map-types";

export function MobileProvinceMap({
  shapes,
  provinces,
}: {
  shapes: CambodiaShape[];
  provinces: HeroProvince[];
}) {
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);

  return (
    <section id="province-map" className="scroll-mt-20 px-5 pb-2 pt-6 lg:hidden">
      <p className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground">Atlas</p>
      <h2 className="mt-1 font-heading text-[1.35rem] font-bold tracking-[-0.04em]">Choose a province</h2>
      <div className="mt-3">
        <HeroCambodiaMap
          shapes={shapes}
          provinces={provinces}
          selectedSlug={selectedSlug}
          onSelect={setSelectedSlug}
        />
      </div>
    </section>
  );
}

export function HomeHeroSection({
  children,
  shapes,
  provinces,
  searchProvinces,
}: {
  children: ReactNode;
  shapes: CambodiaShape[];
  provinces: HeroProvince[];
  searchProvinces: string[];
}) {
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const searchProvince = heroProvinceName(provinces, selectedSlug);

  return (
    <>
      <section className="-mt-[4.75rem] relative isolate overflow-hidden bg-[#f4f7ee] pb-6 pt-24 text-foreground sm:-mt-20 sm:pb-10 sm:pt-32 dark:bg-[#101A15] dark:text-cream">
        <Image
          src="/hero-light.png"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-center dark:hidden"
        />
        <Image
          src="/hero-dark.png"
          alt=""
          fill
          priority
          sizes="100vw"
          className="hidden object-cover object-center dark:block"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 left-0 hidden w-[min(46rem,58%)] bg-gradient-to-r from-white/80 via-white/45 to-transparent lg:block dark:from-[#101A15]/80 dark:via-[#101A15]/35 dark:to-transparent"
        />
        <div className="relative z-10 mx-auto grid w-full max-w-[1320px] gap-8 px-5 sm:px-8 lg:grid-cols-[minmax(0,0.78fr)_minmax(0,1.22fr)] lg:items-center lg:gap-6">
          <div className="order-2 hidden lg:order-1 lg:block">{children}</div>
          <div className="order-1 lg:order-2">
            <div className="mb-2 lg:hidden">
              <h1 className="font-heading text-3xl font-bold tracking-[-0.04em]">Explore Cambodia</h1>
              <p className="mt-1 text-sm text-muted-foreground">Choose a province to discover its routes.</p>
            </div>
            <HeroCambodiaMap
              shapes={shapes}
              provinces={provinces}
              selectedSlug={selectedSlug}
              onSelect={setSelectedSlug}
            />
          </div>
        </div>
        <div
          data-hero-search
          className="relative z-20 mx-auto mt-6 hidden w-full max-w-[1240px] px-4 sm:mt-8 sm:px-8 lg:block"
        >
          <div className="rounded-[1.5rem] border border-white/15 bg-card/80 p-5 shadow-float backdrop-blur-xl sm:p-6">
          <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
            <h2
              id="home-search-title"
              className="font-heading text-lg font-semibold tracking-[-0.035em] text-foreground sm:text-xl"
            >
              Where to next?
            </h2>
            <p className="text-xs text-muted-foreground">
              Search the atlas by place, province, or mood.
            </p>
          </div>
          <HomeSearch
            provinces={searchProvinces}
            province={searchProvince}
            onProvinceChange={(name) => {
              setSelectedSlug(name === "all" ? null : slugForProvinceName(provinces, name));
            }}
          />
        </div>
        </div>
      </section>
    </>
  );
}
