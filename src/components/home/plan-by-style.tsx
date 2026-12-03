import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  Building2,
  Compass,
  Landmark,
  MapPin,
  Mountain,
  Sparkles,
  Trees,
  Utensils,
  Waves,
} from "lucide-react";
import type { TravelCategory } from "@/lib/types";
import { TRAVEL_CATEGORIES } from "@/lib/types";
import { HOME_IMAGES } from "./home-assets";
import { HomeSectionHeading } from "./section-heading";

const categoryIcons: Record<TravelCategory, typeof Landmark> = {
  Temples: Landmark,
  Beaches: Waves,
  Mountains: Mountain,
  Nature: Trees,
  Culture: Sparkles,
  Food: Utensils,
  City: Building2,
  Adventure: Compass,
};

export function PlanByStyle({ routeCount }: { routeCount: number }) {
  return (
    <section className="relative overflow-x-clip bg-background">
      <div className="mx-auto w-full max-w-[1320px] px-5 py-16 sm:px-8 sm:py-20 lg:py-24">
        <HomeSectionHeading
          eyebrow="Plan by style"
          title="PLAN BY PEOPLE AND MOOD."
          href="/templates"
          linkLabel="Find more ideas"
        />

        <div className="mt-9 grid gap-4 lg:grid-cols-12 lg:items-stretch">
          <Link
            data-reveal
            href="/templates?sort=most-used"
            className="group relative flex min-h-[330px] flex-col justify-between overflow-hidden rounded-[1.5rem] bg-lime p-7 text-forest sm:p-8 lg:col-span-4"
          >
            <span
              aria-hidden
              className="pointer-events-none absolute -right-14 -top-14 size-48 rounded-full border-[22px] border-forest/10"
            />
            <span
              aria-hidden
              className="pointer-events-none absolute -bottom-16 -left-10 size-40 rounded-full bg-white/30"
            />

            <div className="relative">
              <p className="inline-flex items-center gap-2 rounded-full bg-forest px-3 py-1.5 text-[0.6rem] font-bold uppercase tracking-[0.15em] text-lime">
                <Sparkles className="size-3" aria-hidden />
                Community picks
              </p>
              <h3 className="display mt-7 max-w-[13rem] text-[clamp(2rem,3vw,2.7rem)] leading-[0.92]">
                Go where the community went.
              </h3>
              <p className="mt-4 max-w-xs text-sm leading-6 text-forest/80">
                No quiz, no algorithm. These are the routes travelers saved,
                copied, and passed on most.
              </p>
            </div>

            <div className="relative mt-8 flex items-end justify-between gap-4">
              <p>
                <span className="font-heading nums text-4xl font-bold leading-none tracking-[-0.06em]">
                  {String(routeCount).padStart(2, "0")}
                </span>
                <span className="mt-1 block text-[0.6rem] font-bold uppercase tracking-[0.16em] text-forest/75">
                  published routes
                </span>
              </p>
              <span
                aria-hidden
                className="arrow-orb flex size-11 shrink-0 items-center justify-center rounded-full bg-forest text-lime"
              >
                <ArrowUpRight className="size-4" />
              </span>
            </div>
          </Link>

          <div className="flex flex-col justify-center rounded-[1.5rem] border border-border bg-secondary/60 p-6 sm:p-8 lg:col-span-5">
            <div className="flex items-center justify-between gap-4">
              <p className="text-[0.62rem] font-bold uppercase tracking-[0.18em] text-travel-deep">
                Choose a mood
              </p>
              <span className="font-khmer text-xs text-foreground/70">រីករាយក្នុងការធ្វើដំណើរកំសាន្ត</span>
            </div>
            <p className="mt-3 max-w-md text-sm leading-6 text-muted-foreground">
              Eight ways into the atlas. Every category opens the community
              templates already filed under it.
            </p>

            <div
              data-category-grid
              className="mt-6 flex flex-wrap gap-2"
            >
              {TRAVEL_CATEGORIES.map((category) => {
                const Icon = categoryIcons[category];
                return (
                  <Link
                    key={category}
                    data-reveal
                    href={`/templates?category=${encodeURIComponent(category)}`}
                    className="group inline-flex h-11 items-center gap-2 rounded-full border border-border bg-card px-3.5 text-sm font-semibold text-foreground transition-colors duration-200 hover:border-foreground hover:bg-lime hover:text-forest"
                  >
                    <span className="flex size-6 items-center justify-center rounded-full bg-muted text-travel-deep transition-colors duration-200 group-hover:bg-white">
                      <Icon className="size-3.5" aria-hidden />
                    </span>
                    {category}
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="relative hidden lg:col-span-3 lg:block">
            <div
              aria-hidden
              className="absolute -right-2 top-10 size-52 rounded-full bg-lavender/50 blur-2xl"
            />
            <div className="relative mx-auto w-full max-w-[16.5rem] rotate-[3.5deg] border border-border bg-card p-3 pb-9 shadow-[0_28px_60px_-34px_rgba(24,37,29,.55)]">
              <span
                aria-hidden
                className="absolute -top-3 left-1/2 h-6 w-24 -translate-x-1/2 rotate-[-5deg] bg-lavender/80"
              />
              <div className="relative aspect-[4/5] overflow-hidden bg-mist">
                <Image
                  src={HOME_IMAGES.countryside}
                  alt="Limestone mountains rising over rice fields in the Cambodian countryside"
                  fill
                  sizes="264px"
                  className="object-cover"
                />
                <span className="absolute left-2 top-2 flex size-8 items-center justify-center rounded-full bg-lime text-forest shadow-sm">
                  <MapPin className="size-4" aria-hidden />
                </span>
              </div>
              <p className="mt-4 font-heading text-sm font-semibold text-foreground">
                Take the long way.
              </p>
              <p className="mt-1 text-[0.65rem] leading-5 text-muted-foreground">
                Cambodia, beyond the temples.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
