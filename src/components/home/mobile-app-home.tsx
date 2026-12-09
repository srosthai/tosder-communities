import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Bookmark, Compass, Route, Sparkles } from "lucide-react";
import { OpenSearchPill } from "@/components/home/open-search-pill";
import { SaveTemplateButton } from "@/features/engagement/engagement-buttons";
import type { DestinationWithCount, HeroProvince, TemplateCardData } from "@/db/queries";
import { formatCurrency, pluralize } from "@/lib/utils";

export function MobileAppHome({
  featured,
  destinations,
  provinces,
  createHref,
  savedHref,
}: {
  featured?: TemplateCardData;
  destinations: DestinationWithCount[];
  provinces: HeroProvince[];
  createHref: string;
  savedHref: string;
}) {
  const chips = provinces.filter((province) => province.published).slice(0, 8);

  return (
    <div className="bg-background px-5 pb-2 pt-5 lg:hidden">
      <p className="flex items-center gap-2 text-[0.72rem] font-semibold text-foreground">
        <span aria-hidden className="size-1.5 rounded-full bg-lime" />
        Discover Cambodia
      </p>
      <h1 className="mt-3 max-w-[18rem] font-heading text-[2.05rem] font-bold leading-[0.98] tracking-[-0.045em]">
        Cambodia is made to be <span className="text-outline dark:text-outline-light">explored.</span>
      </h1>
      <p className="mt-3 max-w-[19rem] text-[0.82rem] leading-5 text-muted-foreground">
        Real places. Community routes. A plan you can make your own.
      </p>

      <div className="mt-5">
        <OpenSearchPill />
      </div>

      <div className="no-scrollbar -mx-5 mt-3 flex gap-2 overflow-x-auto px-5 pb-1">
        <Link href="/explore" className="inline-flex h-9 shrink-0 items-center rounded-full border border-forest bg-forest px-3 text-[0.72rem] font-semibold text-cream dark:border-lime dark:bg-lime dark:text-forest">
          All
        </Link>
        {chips.map((province) => (
          <Link
            key={province.slug}
            href={`/destinations/${province.slug}`}
            className="inline-flex h-9 shrink-0 items-center rounded-full border border-border bg-card px-3 text-[0.72rem] font-semibold text-muted-foreground"
          >
            {province.name}
          </Link>
        ))}
      </div>

      {featured ? (
        <article className="relative mt-4 h-[210px] overflow-hidden rounded-[23px] bg-forest shadow-[0_18px_40px_-26px_rgba(24,37,29,0.4)]">
          <Image
            src={featured.coverImageUrl}
            alt=""
            fill
            priority
            sizes="360px"
            unoptimized={featured.coverImageUrl.startsWith("/api/media/")}
            className="object-cover"
          />
          <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-forest/95 via-forest/45 to-forest/10" />
          <SaveTemplateButton
            templateId={featured.id}
            initialSaved={featured.saved}
            className="absolute right-3 top-3 z-10 !size-10 !rounded-full !border-white/40 !bg-forest/55 !px-0 !text-cream backdrop-blur-md"
          />
          <Link href={`/templates/${featured.slug}`} className="absolute inset-0 z-[1]" aria-label={`Open ${featured.title}`} />
          <div className="pointer-events-none absolute inset-x-4 bottom-4 z-[2] text-cream">
            <span className="inline-flex items-center gap-1 rounded-md bg-lime px-2 py-1 text-[0.58rem] font-extrabold uppercase tracking-[0.08em] text-forest">
              <Sparkles aria-hidden className="size-3" />
              Featured route
            </span>
            <h2 className="mt-2 font-heading text-[1.45rem] font-bold leading-[1.02] tracking-[-0.04em]">{featured.title}</h2>
            <p className="mt-1 text-[0.72rem] text-cream/85">
              {pluralize(featured.durationDays, "day")} · {formatCurrency(featured.estimatedBudget)} · {featured.usageCount} uses
            </p>
            <p className="mt-1 text-[0.72rem] text-cream/80">by {featured.creatorName}</p>
          </div>
        </article>
      ) : (
        <Link href="/explore" className="mt-4 flex h-28 items-center justify-between rounded-[23px] bg-forest px-5 text-cream">
          <span>
            <span className="block text-xs text-lime">No featured route yet</span>
            <span className="mt-1 block font-heading text-xl font-bold">Browse the atlas</span>
          </span>
          <ArrowUpRight aria-hidden className="size-5" />
        </Link>
      )}

      <div className="mt-6 flex items-end justify-between gap-3">
        <div>
          <p className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground">Go somewhere</p>
          <h2 className="mt-1 font-heading text-[1.45rem] font-bold tracking-[-0.04em]">Start your journey</h2>
        </div>
        <Link href="/explore" className="inline-flex min-h-11 items-center gap-1 text-[0.72rem] font-bold">
          See all <ArrowUpRight aria-hidden className="size-3.5" />
        </Link>
      </div>
      <div className="no-scrollbar -mx-5 mt-3 flex gap-3 overflow-x-auto px-5 pb-1">
        {destinations.slice(0, 6).map((destination) => (
          <Link
            key={destination.slug}
            href={`/destinations/${destination.slug}`}
            className="relative h-36 w-[72%] shrink-0 overflow-hidden rounded-2xl bg-muted"
          >
            <Image
              src={destination.coverImageUrl}
              alt=""
              fill
              sizes="280px"
              unoptimized={destination.coverImageUrl.startsWith("/api/media/")}
              className="object-cover"
            />
            <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-forest/70 via-transparent to-forest/25" />
            <span className="absolute left-3 right-10 top-3 text-cream">
              <span className="block text-[0.68rem] text-cream/80">{destination.province}</span>
              <span className="block truncate font-heading text-lg font-semibold">{destination.name}</span>
            </span>
            <span className="absolute right-3 top-3 grid size-8 place-items-center rounded-full bg-cream/90 text-forest">
              <ArrowUpRight aria-hidden className="size-4" />
            </span>
          </Link>
        ))}
      </div>

      <section className="mt-6 rounded-[1.4rem] bg-secondary p-4" aria-label="How TosDer works">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground">Travel your way</p>
            <h2 className="mt-1 font-heading text-[1.35rem] font-bold leading-tight tracking-[-0.04em]">Made by travelers. Kept by you.</h2>
          </div>
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-lime text-forest">
            <Route aria-hidden className="size-4" />
          </span>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-2">
          {[
            { href: "/explore", icon: Compass, title: "Discover", detail: "Find a place" },
            { href: savedHref, icon: Bookmark, title: "Keep", detail: "Save a route" },
            { href: createHref, icon: Route, title: "Make it yours", detail: "Copy and edit" },
          ].map((step) => (
            <Link key={step.title} href={step.href} className="rounded-xl bg-card px-2 py-3 text-center">
              <step.icon aria-hidden className="mx-auto size-4 text-foreground" />
              <span className="mt-2 block text-[0.68rem] font-semibold leading-4">{step.title}</span>
              <span className="mt-0.5 block text-[0.62rem] text-muted-foreground">{step.detail}</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
