import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, MapPin, Plus, Send } from "lucide-react";

function CountPill({ count }: { count: number }) {
  return (
    <div className="inline-flex items-center gap-3 rounded-full bg-forest px-4 py-2.5 text-cream shadow-float">
      <span className="display nums text-2xl leading-none text-lime">
        {String(count).padStart(2, "0")}
      </span>
      <span className="text-[0.55rem] font-bold uppercase leading-4 tracking-[0.14em] text-cream/65">
        Community
        <br />
        templates
      </span>
    </div>
  );
}

export function TemplatesHero({ templateCount }: { templateCount: number }) {
  return (
    <section className="relative overflow-hidden bg-background sm:border-b sm:border-border sm:bg-secondary">
      <div
        aria-hidden
        className="pointer-events-none absolute -left-28 bottom-0 hidden size-80 rounded-full bg-lavender/40 blur-3xl sm:block"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-20 top-0 hidden size-72 rounded-full bg-lime/35 blur-3xl sm:block"
      />

      <div className="relative mx-auto w-full max-w-[1320px] px-5 pb-6 pt-4 sm:px-8 sm:pb-20 sm:pt-10">
        <nav aria-label="Breadcrumb" className="hidden items-center gap-2 text-xs text-foreground/70 sm:flex">
          <Link href="/" className="transition-colors hover:text-foreground">
            Home
          </Link>
          <span aria-hidden>/</span>
          <span className="text-foreground/75">Templates</span>
        </nav>

        <div className="mt-5 grid items-center gap-10 sm:mt-7 lg:grid-cols-[1.05fr_0.95fr] lg:gap-8">
          <div className="min-w-0">
            <p className="mb-4 inline-flex items-center gap-2 text-[0.65rem] font-bold uppercase tracking-[0.18em] text-travel-deep">
              <span className="size-1.5 rounded-full bg-lime" aria-hidden />
              The templates atlas
            </p>

            <h1 className="font-heading text-[1.85rem] font-bold tracking-[-0.045em] text-foreground sm:text-[clamp(2.45rem,5vw,5.2rem)] sm:uppercase sm:leading-[0.86] sm:tracking-[-0.06em]">
              <span className="sm:hidden">Find a route.</span>
              <span className="hidden sm:contents">
              <span className="block">Community</span>
              <span className="block">travel</span>
              <span className="block">templates.</span>
              <span className="block">real trips,</span>
              <span className="block text-outline">your way.</span>
              </span>
            </h1>

            <p className="mt-3 hidden max-w-xl text-sm leading-7 text-foreground/70 sm:mt-5 sm:block sm:text-base sm:leading-8">
              Community-built itineraries with real days, budgets, and stops.
              Discover routes from fellow travelers, then copy, customize, and make
              them yours.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              <Link
                href="/templates/create"
                className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
              >
                <Plus className="size-4" />
                Create a template
              </Link>
              <Link
                href="/explore"
                className="inline-flex h-11 items-center gap-2 rounded-full border border-border px-5 text-sm font-semibold text-foreground transition-colors hover:border-foreground/40 hover:bg-muted"
              >
                Start with a place
                <ArrowUpRight className="size-4" />
              </Link>
            </div>

            <div className="mt-6 hidden sm:block lg:hidden">
              <CountPill count={templateCount} />
            </div>
          </div>

          {/* Desktop collage */}
          <div className="relative hidden min-h-[440px] lg:block">
            <div
              aria-hidden
              className="absolute left-8 top-6 size-[21rem] rounded-[46%_54%_42%_58%/58%_44%_56%_42%] bg-lavender"
            />
            <div
              aria-hidden
              className="absolute right-2 top-4 size-48 rounded-full bg-lime/50 blur-2xl"
            />

            <div className="absolute left-6 top-0 h-[78%] w-[68%] overflow-hidden rounded-[2.5rem_2.5rem_2.5rem_7rem] border-[10px] border-white bg-mist shadow-float">
              <Image
                src="/images/angkor-dawn.webp"
                alt="Angkor Wat reflected in water at dawn"
                fill
                priority
                sizes="(max-width: 1024px) 60vw, 34vw"
                className="object-cover"
              />
              <span className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-forest/55 to-transparent" />
              <span className="absolute bottom-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-cream/95 px-3 py-1.5 text-[0.62rem] font-bold uppercase tracking-[0.12em] text-forest backdrop-blur">
                <MapPin className="size-3 text-travel-deep" />
                Siem Reap
              </span>
            </div>

            <div className="absolute -bottom-2 right-2 z-20 size-40 overflow-hidden rounded-full border-[8px] border-white bg-mist shadow-float">
              <Image
                src="/images/koh-rong.webp"
                alt="Koh Rong beach and turquoise water"
                fill
                sizes="160px"
                className="object-cover"
              />
            </div>

            <div className="absolute -right-1 top-2 z-20 size-28 overflow-hidden rounded-full border-[6px] border-white bg-mist shadow-card">
              <Image
                src="/images/mondulkiri.webp"
                alt="Bou Sra waterfall in Mondulkiri"
                fill
                sizes="112px"
                className="object-cover"
              />
            </div>

            <svg
              aria-hidden
              viewBox="0 0 230 170"
              className="absolute -right-2 top-28 h-40 w-56 text-lime-deep"
              fill="none"
            >
              <path
                d="M8 142C54 52 126 30 208 62"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeDasharray="2 11"
              />
            </svg>
            <Send
              aria-hidden
              className="absolute right-4 top-[5.8rem] size-8 -rotate-12 text-foreground"
              strokeWidth={1.6}
            />

            <div className="absolute -bottom-1 left-0 z-30">
              <CountPill count={templateCount} />
            </div>
          </div>

          {/* Compact collage for tablet / phone */}
          <div className="relative mx-auto mt-2 hidden h-64 w-full max-w-sm sm:block lg:hidden">
            <div
              aria-hidden
              className="absolute left-2 top-4 size-48 rounded-[46%_54%_42%_58%/58%_44%_56%_42%] bg-lavender"
            />
            <div
              aria-hidden
              className="absolute right-0 top-0 size-32 rounded-full bg-lime/50 blur-xl"
            />
            <div className="absolute left-0 top-0 h-52 w-40 overflow-hidden rounded-[2rem_2rem_2rem_5rem] border-[6px] border-white bg-mist shadow-float">
              <Image
                src="/images/angkor-dawn.webp"
                alt="Angkor Wat reflected in water at dawn"
                fill
                priority
                sizes="(max-width: 640px) 45vw, 220px"
                className="object-cover"
              />
            </div>
            <div className="absolute -bottom-1 right-1 z-20 size-28 overflow-hidden rounded-full border-[6px] border-white bg-mist shadow-float">
              <Image
                src="/images/koh-rong.webp"
                alt="Koh Rong beach and turquoise water"
                fill
                sizes="112px"
                className="object-cover"
              />
            </div>
            <div className="absolute right-4 top-1 z-20 size-20 overflow-hidden rounded-full border-4 border-white bg-mist shadow-card">
              <Image
                src="/images/mondulkiri.webp"
                alt="Bou Sra waterfall in Mondulkiri"
                fill
                sizes="80px"
                className="object-cover"
              />
            </div>
            <Send
              aria-hidden
              className="absolute -right-1 top-24 size-7 -rotate-12 text-foreground"
              strokeWidth={1.6}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
