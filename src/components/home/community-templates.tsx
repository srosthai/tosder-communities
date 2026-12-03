import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  Clock3,
  Heart,
  MapPin,
  Users,
  Wallet,
} from "lucide-react";
import { SaveTemplateButton } from "@/features/engagement/engagement-buttons";
import type { TemplateCardData } from "@/db/queries";
import { formatCurrency, pluralize } from "@/lib/utils";
import { HomeSectionHeading } from "./section-heading";

function FeaturedTemplate({ template }: { template: TemplateCardData }) {
  return (
    <article
      data-reveal
      className="group overflow-hidden rounded-[1.5rem] border border-border bg-card shadow-card"
    >
      <div className="grid h-full lg:grid-cols-[1.04fr_0.96fr]">
        <div className="relative min-h-[270px] overflow-hidden bg-mist lg:min-h-[430px]">
          <Link
            href={`/templates/${template.slug}`}
            aria-label={`Open ${template.title}`}
            className="absolute inset-0 z-10"
          >
            <Image
              src={template.coverImageUrl}
              unoptimized={template.coverImageUrl.startsWith("/api/media/")}
              alt={`Cover photo for ${template.title}`}
              fill
              sizes="(max-width: 1024px) 100vw, 42vw"
              className="object-cover transition-transform duration-200 ease-out group-hover:scale-[1.03]"
            />
            <span
              aria-hidden
              className="absolute inset-0 bg-gradient-to-t from-forest/70 via-forest/5 to-transparent"
            />
          </Link>

          <span className="pointer-events-none absolute left-4 top-4 z-20 rounded-full bg-cream/95 px-3 py-1.5 text-[0.6rem] font-bold uppercase tracking-[0.13em] text-forest backdrop-blur-sm">
            {template.category}
          </span>

          <span className="pointer-events-none absolute bottom-4 left-4 z-20 inline-flex items-center gap-1.5 rounded-full bg-forest/70 px-3 py-1.5 text-[0.65rem] font-medium text-cream backdrop-blur-sm">
            <MapPin className="size-3 text-lime" aria-hidden />
            {template.province}
          </span>
        </div>

        <div className="relative flex flex-col p-6 sm:p-8">
          <div className="flex items-start justify-between gap-3">
            <p className="pt-1 text-[0.62rem] font-bold uppercase tracking-[0.18em] text-travel-deep">
              Featured community route
            </p>
            <SaveTemplateButton
              templateId={template.id}
              initialSaved={template.saved}
              label
              className="!h-11 !shrink-0 !rounded-full !px-4 !text-xs !font-semibold"
            />
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-[0.72rem] text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <Clock3 className="size-3.5 text-travel-deep" aria-hidden />
              {pluralize(template.durationDays, "day")}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Wallet className="size-3.5 text-travel-deep" aria-hidden />
              {formatCurrency(template.estimatedBudget)}
            </span>
          </div>

          <h3 className="mt-3 font-heading text-[clamp(1.65rem,2.5vw,2.4rem)] font-semibold leading-[1.06] tracking-[-0.045em] text-foreground">
            <Link href={`/templates/${template.slug}`} className="hover:text-travel-deep">
              {template.title}
            </Link>
          </h3>

          <p className="mt-3 line-clamp-3 text-sm leading-7 text-muted-foreground">
            {template.description}
          </p>

          <div className="mt-auto flex flex-wrap items-center justify-between gap-4 pt-7">
            <Link
              href={`/creators/${template.creatorId}`}
              className="flex min-h-11 min-w-0 items-center gap-2.5"
            >
              <span className="relative size-9 shrink-0 overflow-hidden rounded-full bg-mist ring-2 ring-lime/70">
                {template.creatorAvatarUrl ? (
                  <Image
                    src={template.creatorAvatarUrl}
                    alt=""
                    fill
                    sizes="36px"
                    className="object-cover"
                  />
                ) : (
                  <span className="flex size-full items-center justify-center text-[0.65rem] font-bold text-foreground">
                    {template.creatorName.slice(0, 1)}
                  </span>
                )}
              </span>
              <span className="min-w-0">
                <span className="block text-[0.6rem] uppercase tracking-[0.12em] text-muted-foreground">
                  Created by
                </span>
                <span className="block truncate text-xs font-semibold text-foreground">
                  {template.creatorName}
                </span>
              </span>
            </Link>

            <div className="flex items-center gap-3 text-[0.7rem] text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <Heart className="size-3.5 text-coral" aria-hidden />
                {template.likeCount}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Users className="size-3.5 text-travel-deep" aria-hidden />
                {template.usageCount} used
              </span>
              <Link
                href={`/templates/${template.slug}`}
                aria-label={`View ${template.title}`}
                className="arrow-orb flex size-11 items-center justify-center rounded-full bg-primary text-primary-foreground transition-colors hover:bg-primary/90"
              >
                <ArrowUpRight className="size-4" aria-hidden />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

function CompactTemplateRow({ template }: { template: TemplateCardData }) {
  return (
    <article
      data-reveal
      className="group flex items-center gap-3 rounded-2xl border border-border bg-card p-2.5 pr-3 transition-colors duration-200 hover:border-foreground/25"
    >
      <Link
        href={`/templates/${template.slug}`}
        aria-label={`Open ${template.title}`}
        className="relative size-[84px] shrink-0 overflow-hidden rounded-xl bg-mist"
      >
        <Image
          src={template.coverImageUrl}
          unoptimized={template.coverImageUrl.startsWith("/api/media/")}
          alt={`Cover photo for ${template.title}`}
          fill
          sizes="84px"
          className="object-cover transition-transform duration-200 ease-out group-hover:scale-[1.05]"
        />
      </Link>

      <div className="min-w-0 flex-1">
        <p className="truncate text-[0.58rem] font-bold uppercase tracking-[0.13em] text-travel-deep">
          {template.province}
        </p>
        <h3 className="mt-1 font-heading text-[0.95rem] font-semibold leading-[1.2] tracking-[-0.02em] text-foreground">
          <Link
            href={`/templates/${template.slug}`}
            className="line-clamp-2 hover:text-travel-deep"
          >
            {template.title}
          </Link>
        </h3>
        <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.66rem] text-muted-foreground">
          <span>{pluralize(template.durationDays, "day")}</span>
          <span aria-hidden className="inline-block size-0.5 rounded-full bg-foreground/30" />
          <span>{formatCurrency(template.estimatedBudget)}</span>
        </p>
      </div>

      <SaveTemplateButton
        templateId={template.id}
        initialSaved={template.saved}
        className="!size-11 !shrink-0 !rounded-full !border-border !px-0"
      />
    </article>
  );
}

export function CommunityTemplates({
  featured,
  compact,
}: {
  featured?: TemplateCardData;
  compact: TemplateCardData[];
}) {
  const seen = new Set<string>();
  if (featured) seen.add(featured.id);
  const rows = compact
    .filter((template) => {
      if (seen.has(template.id)) return false;
      seen.add(template.id);
      return true;
    })
    .slice(0, 3);

  return (
    <section className="border-y border-border bg-secondary">
      <div className="mx-auto w-full max-w-[1320px] px-5 py-16 sm:px-8 sm:py-20 lg:py-24">
        <HomeSectionHeading
          eyebrow="From our community"
          title="REAL TRIPS, REAL PEOPLE."
          description="Routes with a traveler behind them. Read the whole plan, save the ones you like, and make one yours."
          href="/templates"
          linkLabel="Browse all templates"
        />

        {featured ? (
          <div className="mt-9 grid gap-4 lg:grid-cols-[1.35fr_0.65fr]">
            <FeaturedTemplate template={featured} />

            <div className="flex min-w-0 flex-col gap-3">
              {rows.map((template) => (
                <CompactTemplateRow key={template.id} template={template} />
              ))}

              {rows.length === 0 && (
                <div className="flex flex-1 flex-col justify-center rounded-2xl border border-dashed border-border bg-card/60 p-6">
                  <p className="font-heading text-lg font-semibold text-foreground">
                    More routes are on the way.
                  </p>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    The first published routes will appear here as the community
                    shares them.
                  </p>
                </div>
              )}

              <Link
                href="/templates"
                className="group mt-auto flex h-12 items-center justify-between gap-3 rounded-2xl border border-border bg-card px-4 text-sm font-semibold text-foreground transition-colors duration-200 hover:border-foreground/35 hover:bg-lime/20"
              >
                Browse every community route
                <span
                  aria-hidden
                  className="arrow-orb flex size-8 items-center justify-center rounded-full bg-primary text-primary-foreground"
                >
                  <ArrowUpRight className="size-3.5" />
                </span>
              </Link>
            </div>
          </div>
        ) : (
          <div className="mt-9 flex min-h-[260px] flex-col items-center justify-center rounded-[1.5rem] border border-dashed border-border bg-card/60 px-6 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-lime text-forest">
              <Heart className="size-5" aria-hidden />
            </span>
            <h3 className="display mt-4 text-2xl text-foreground">
              No published routes yet.
            </h3>
            <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
              The first community template will appear here. If you have a route
              worth sharing, you can be first.
            </p>
            <Link
              href="/templates/create"
              className="mt-5 inline-flex h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Create a template
              <ArrowUpRight className="size-4" aria-hidden />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
