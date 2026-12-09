import Image from "next/image";
import { CoverMedia } from "@/components/shared/cover-media";
import Link from "next/link";
import { ArrowUpRight, Clock3, Heart, MapPin, Users, Wallet } from "lucide-react";
import { SaveTemplateButton } from "@/features/engagement/engagement-buttons";
import type { TemplateCardData } from "@/db/queries";
import { cn, formatCurrency, pluralize } from "@/lib/utils";

export function TemplateCard({
  template,
  variant = "default",
  className,
}: {
  template: TemplateCardData;
  variant?: "default" | "feature";
  className?: string;
}) {
  const feature = variant === "feature";

  return (
    <article
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1 hover:border-foreground/25 hover:shadow-float sm:rounded-[1.75rem]",
        feature && "lg:grid lg:grid-cols-[1.06fr_0.94fr] lg:items-stretch",
        className,
      )}
    >
      <div
        className={cn(
          "relative aspect-[16/10] overflow-hidden bg-mist sm:aspect-[4/3]",
          feature && "lg:aspect-auto lg:h-full lg:min-h-[360px]",
        )}
      >
        <Link
          href={`/templates/${template.slug}`}
          className="absolute inset-0 z-10"
          aria-label={`Open ${template.title}`}
        >
          <Image
            src={template.coverImageUrl}
            unoptimized={template.coverImageUrl.startsWith("/api/media/")}
            alt=""
            fill
            sizes={
              feature
                ? "(max-width: 1024px) 100vw, 55vw"
                : "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            }
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          />
          <span className="absolute inset-0 bg-gradient-to-t from-forest/45 via-forest/5 to-transparent opacity-70" />
        </Link>
        <span className="pointer-events-none absolute left-4 top-4 rounded-full bg-cream/95 px-3 py-1.5 text-[0.62rem] font-bold uppercase tracking-[0.12em] text-forest shadow-sm backdrop-blur">
          {template.category}
        </span>
        <SaveTemplateButton
          templateId={template.id}
          initialSaved={template.saved}
          className="absolute right-3 top-3 z-20 size-9 !px-0 shadow-sm backdrop-blur"
        />
        <span className="pointer-events-none absolute bottom-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-forest/85 px-3 py-1.5 text-[0.66rem] font-medium text-cream backdrop-blur-sm">
          <MapPin className="size-3 text-lime" />
          {template.province}
        </span>
      </div>

      <div
        className={cn(
          "flex flex-1 flex-col p-3.5 sm:p-5",
          feature && "justify-center p-6 sm:p-8 lg:p-9",
        )}
      >
        <div
          className={cn(
            "flex flex-wrap items-center gap-x-3.5 gap-y-1.5 text-[0.72rem] text-muted-foreground",
            feature && "text-xs",
          )}
        >
          <span className="inline-flex items-center gap-1.5">
            <Clock3 className="size-3.5 text-travel-deep" />
            {pluralize(template.durationDays, "day")}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Wallet className="size-3.5 text-travel-deep" />
            {formatCurrency(template.estimatedBudget)}
          </span>
          <span className="hidden items-center gap-1.5 sm:inline-flex">
            <Heart className="size-3.5 text-coral" />
            {template.likeCount}
          </span>
          <span className="hidden items-center gap-1.5 sm:inline-flex">
            <Users className="size-3.5 text-travel-deep" />
            {template.usageCount} used
          </span>
        </div>

        <h3
          className={cn(
            "mt-3 font-heading font-semibold leading-[1.12] tracking-[-0.035em] text-foreground transition-colors group-hover:text-travel-deep",
            feature
              ? "text-[clamp(1.55rem,2.4vw,2.35rem)]"
              : "text-[1.08rem]",
          )}
        >
          <Link href={`/templates/${template.slug}`}>{template.title}</Link>
        </h3>
        <p
          className={cn(
            "mt-2 hidden text-[0.82rem] leading-6 text-muted-foreground sm:line-clamp-2 sm:block",
            feature && "mt-3 max-w-md text-sm leading-7",
          )}
        >
          {template.description}
        </p>

        <div
          className={cn(
            "mt-auto flex items-center justify-between gap-3 pt-3 sm:pt-5",
            feature && "pt-7",
          )}
        >
          <Link
            href={`/creators/${template.creatorId}`}
            className="flex min-w-0 items-center gap-2.5"
          >
            <span className="relative size-8 shrink-0 overflow-hidden rounded-full bg-mist ring-2 ring-lime/70">
              {template.creatorAvatarUrl ? (
                <Image
                  src={template.creatorAvatarUrl}
                  alt=""
                  fill
                  sizes="32px"
                  className="object-cover"
                />
              ) : (
                <span className="flex size-full items-center justify-center text-[0.6rem] font-semibold text-foreground">
                  {template.creatorName.slice(0, 1)}
                </span>
              )}
            </span>
            <span className="truncate text-xs text-muted-foreground">
              by <span className="font-semibold text-foreground">{template.creatorName}</span>
            </span>
          </Link>
          <Link
            href={`/templates/${template.slug}`}
            aria-label={`View ${template.title}`}
            className="arrow-orb flex size-9 shrink-0 items-center justify-center rounded-full border border-border bg-muted text-foreground transition-colors hover:border-foreground hover:bg-primary hover:text-primary-foreground"
          >
            <ArrowUpRight className="size-4" />
          </Link>
        </div>
      </div>
    </article>
  );
}

export function TemplateListRow({ template }: { template: TemplateCardData }) {
  return (
    <article className="flex items-center gap-3 py-3">
      <Link href={`/templates/${template.slug}`} aria-label={`Open ${template.title}`} className="relative size-[4.75rem] shrink-0 overflow-hidden rounded-xl bg-muted">
        <Image
          src={template.coverImageUrl}
          alt=""
          fill
          sizes="76px"
          unoptimized={template.coverImageUrl.startsWith("/api/media/")}
          className="object-cover"
        />
      </Link>
      <div className="min-w-0 flex-1">
        <Link href={`/templates/${template.slug}`} className="line-clamp-2 font-heading text-[0.95rem] font-semibold leading-snug">
          {template.title}
        </Link>
        <p className="mt-1 truncate text-xs text-muted-foreground">
          {template.province} · {pluralize(template.durationDays, "day")} · {formatCurrency(template.estimatedBudget)}
        </p>
      </div>
      <SaveTemplateButton
        templateId={template.id}
        initialSaved={template.saved}
        className="!size-10 shrink-0 !rounded-full !px-0"
      />
    </article>
  );
}

export function TemplatePosterCard({
  template,
  className,
  feature = false,
}: {
  template: TemplateCardData;
  className?: string;
  feature?: boolean;
}) {
  return (
    <article
      className={cn(
        "group relative flex h-full min-h-[260px] flex-col overflow-hidden rounded-[1.75rem] bg-forest text-cream",
        className,
      )}
    >
      <Image
        src={template.coverImageUrl}
        unoptimized={template.coverImageUrl.startsWith("/api/media/")}
        alt=""
        fill
        sizes={
          feature
            ? "(max-width: 640px) 100vw, (max-width: 1024px) 100vw, 50vw"
            : "(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 25vw"
        }
        className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
      />
      <span className="absolute inset-0 bg-gradient-to-t from-forest via-forest/45 to-transparent" />
      <span className="absolute inset-0 bg-forest/5" />

      <Link
        href={`/templates/${template.slug}`}
        aria-label={`Open ${template.title}`}
        className="absolute inset-0 z-10 rounded-[1.75rem] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime"
      />

      <div
        className={cn(
          "pointer-events-none relative z-20 flex h-full flex-col justify-between p-4 sm:p-5",
          feature && "sm:p-6",
        )}
      >
        <div className="flex items-start justify-between gap-3">
          <span className="rounded-full bg-cream/95 px-3 py-1.5 text-[0.6rem] font-bold uppercase tracking-[0.12em] text-forest shadow-sm backdrop-blur">
            {template.category}
          </span>
          <SaveTemplateButton
            templateId={template.id}
            initialSaved={template.saved}
            className="pointer-events-auto relative z-30 size-9 !rounded-full !px-0 shadow-sm backdrop-blur"
          />
        </div>

        <div>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-forest/70 px-2.5 py-1.5 text-[0.62rem] font-medium text-cream backdrop-blur-sm">
              <MapPin className="size-3 text-lime" />
              {template.province}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-cream/15 px-2.5 py-1.5 text-[0.62rem] font-medium text-cream backdrop-blur-sm">
              <Clock3 className="size-3 text-lime" />
              {pluralize(template.durationDays, "day")}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-cream/15 px-2.5 py-1.5 text-[0.62rem] font-medium text-cream backdrop-blur-sm">
              <Wallet className="size-3 text-lime" />
              {formatCurrency(template.estimatedBudget)}
            </span>
          </div>

          <h3
            className={cn(
              "mt-3 line-clamp-2 font-heading font-semibold leading-[1.05] tracking-[-0.04em] text-cream",
              feature
                ? "text-[clamp(1.65rem,2.6vw,2.4rem)]"
                : "text-[clamp(1.05rem,1.8vw,1.6rem)]",
            )}
          >
            {template.title}
          </h3>

          <div className="mt-4 flex items-center justify-between gap-3">
            <Link
              href={`/creators/${template.creatorId}`}
              className="pointer-events-auto relative z-30 flex min-w-0 items-center gap-2"
            >
              <span className="relative size-7 shrink-0 overflow-hidden rounded-full bg-mist ring-2 ring-lime/70">
                {template.creatorAvatarUrl ? (
                  <Image
                    src={template.creatorAvatarUrl}
                    alt=""
                    fill
                    sizes="28px"
                    className="object-cover"
                  />
                ) : (
                  <span className="flex size-full items-center justify-center text-[0.58rem] font-bold text-foreground">
                    {template.creatorName.slice(0, 1)}
                  </span>
                )}
              </span>
              <span className="truncate text-[0.68rem] text-cream/90">
                by <span className="font-semibold text-cream">{template.creatorName}</span>
              </span>
            </Link>

            <div className="flex shrink-0 items-center gap-3 text-[0.65rem] text-cream/85">
              <span className="inline-flex items-center gap-1">
                <Heart className="size-3.5 text-coral" />
                {template.likeCount}
              </span>
              <span className="inline-flex items-center gap-1">
                <Users className="size-3.5 text-lime" />
                {template.usageCount}
              </span>
              <span
                aria-hidden="true"
                className="arrow-orb flex size-9 items-center justify-center rounded-full bg-lime text-forest"
              >
                <ArrowUpRight className="size-4" />
              </span>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

export function CompactTemplateCard({ template }: { template: TemplateCardData }) {
  return (
    <Link
      href={`/templates/${template.slug}`}
      className="group flex gap-3.5 rounded-2xl border border-border bg-card p-2.5 transition-colors hover:border-foreground/25 hover:bg-muted"
    >
      <div className="relative size-24 shrink-0 overflow-hidden rounded-xl bg-mist">
        <Image
          src={template.coverImageUrl}
          unoptimized={template.coverImageUrl.startsWith("/api/media/")}
          alt=""
          fill
          sizes="96px"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>
      <div className="flex min-w-0 flex-1 flex-col py-1">
        <p className="text-[0.62rem] font-bold uppercase tracking-[0.12em] text-travel-deep">
          {template.province}
        </p>
        <h3 className="mt-1 line-clamp-2 font-heading text-[0.95rem] font-semibold leading-[1.2] text-foreground">
          {template.title}
        </h3>
        <div className="mt-auto flex items-center justify-between gap-2 pt-2 text-[0.68rem] text-muted-foreground">
          <span>
            {pluralize(template.durationDays, "day")} ·{" "}
            {formatCurrency(template.estimatedBudget)}
          </span>
          <ArrowUpRight className="size-3.5 shrink-0 text-foreground/70 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground" />
        </div>
      </div>
    </Link>
  );
}

export function DestinationCard({
  destination,
  className,
  size = "default",
  index,
  priority = false,
}: {
  destination: {
    name: string;
    slug: string;
    province: string;
    category: string;
    coverImageUrl: string;
    templateCount: number;
  };
  className?: string;
  size?: "default" | "feature";
  index?: number;
  priority?: boolean;
}) {
  const feature = size === "feature";

  return (
    <Link
      href={`/destinations/${destination.slug}`}
      className={cn(
        "group relative flex aspect-[4/5] min-w-0 flex-col justify-between overflow-hidden rounded-2xl bg-forest p-4 text-cream sm:p-5",
        feature && "p-5 sm:p-8",
        className,
      )}
    >
      <CoverMedia
        src={destination.coverImageUrl}
        alt=""
        priority={priority}
        sizes={
          feature
            ? "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 60vw"
            : "(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 25vw"
        }
        className="transition-transform duration-700 ease-out group-hover:scale-[1.05]"
      />
      <span className="absolute inset-0 bg-gradient-to-t from-forest via-forest/30 to-forest/5" />
      <span className="absolute inset-0 bg-forest/10 transition-colors duration-500 group-hover:bg-forest/0" />

      <div className="relative z-10 flex min-w-0 items-start justify-between gap-2">
        <span className="max-w-[70%] truncate rounded-full bg-cream/95 px-2.5 py-1 text-[0.58rem] font-bold uppercase tracking-[0.12em] text-forest shadow-sm backdrop-blur sm:px-3 sm:py-1.5 sm:text-[0.6rem]">
          {destination.category}
        </span>
        {typeof index === "number" && (
          <span
            aria-hidden="true"
            className="shrink-0 rounded-full bg-forest/60 px-2 py-1 font-heading text-[0.62rem] font-medium tracking-[0.14em] text-cream backdrop-blur-sm"
          >
            {String(index + 1).padStart(2, "0")}
          </span>
        )}
      </div>

      <div className="relative z-10 min-w-0">
        {destination.province !== destination.name && (
          <p className="flex min-w-0 items-center gap-1.5 text-[0.68rem] text-cream/75">
            <MapPin className="size-3 shrink-0 text-lime" />
            <span className="truncate">{destination.province}</span>
          </p>
        )}
        <h3
          className={cn(
            "font-heading font-semibold leading-[1.05] tracking-[-0.04em] text-cream",
            destination.province !== destination.name && "mt-1.5",
            feature
              ? "line-clamp-2 text-[clamp(1.8rem,8vw,3.4rem)]"
              : "line-clamp-2 text-[1.35rem] sm:text-[1.3rem]",
          )}
        >
          {destination.name}
        </h3>
        <div className="mt-3 flex items-center justify-between gap-2">
          <p className="min-w-0 truncate text-[0.7rem] text-cream/70">
            {pluralize(destination.templateCount, "template")}
          </p>
          <span
            className={cn(
              "arrow-orb flex shrink-0 items-center justify-center rounded-full bg-lime text-forest",
              feature ? "size-11" : "size-9",
            )}
          >
            <ArrowUpRight className={feature ? "size-5" : "size-4"} />
          </span>
        </div>
      </div>
    </Link>
  );
}

export function CreatorCard({
  creator,
}: {
  creator: {
    profile: { id: string; displayName: string; avatarUrl: string | null; bio: string | null };
    uses: number;
    publishedTemplates: number;
    rank?: number;
  };
}) {
  return (
    <Link
      href={`/creators/${creator.profile.id}`}
      className="group flex items-center gap-4 rounded-2xl border border-border bg-white p-4 transition-colors hover:border-foreground/25 hover:bg-cream"
    >
      <div className="relative size-12 shrink-0 overflow-hidden rounded-full bg-mist ring-2 ring-lime/70">
        {creator.profile.avatarUrl ? (
          <Image
            src={creator.profile.avatarUrl}
            alt=""
            fill
            sizes="48px"
            className="object-cover"
          />
        ) : (
          <span className="flex size-full items-center justify-center text-sm font-semibold text-forest">
            {creator.profile.displayName.slice(0, 1)}
          </span>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <h3 className="truncate font-heading text-sm font-semibold text-forest group-hover:text-travel-deep">
            {creator.profile.displayName}
          </h3>
          {creator.rank ? (
            <span className="rounded-full bg-lime px-2 py-0.5 text-[0.58rem] font-bold text-foreground">
              #{creator.rank}
            </span>
          ) : null}
        </div>
        <p className="mt-1 text-xs text-muted-foreground">
          {pluralize(creator.publishedTemplates, "route")} · {creator.uses} qualified uses
        </p>
      </div>
      <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-forest/15 text-forest transition-colors group-hover:bg-forest group-hover:text-cream">
        <ArrowUpRight className="size-4" />
      </span>
    </Link>
  );
}
