import Link from "next/link";
import { CoverMedia } from "@/components/shared/cover-media";
import { ArrowUpRight, MapPin } from "lucide-react";
import type { DestinationWithCount } from "@/db/queries";
import { cn, pluralize } from "@/lib/utils";
import { HomeSectionHeading } from "./section-heading";

function DestinationBentoCard({
  destination,
  index,
  size,
  className,
}: {
  destination: DestinationWithCount;
  index: number;
  size: "feature" | "medium" | "small";
  className?: string;
}) {
  const feature = size === "feature";

  return (
    <Link
      href={`/destinations/${destination.slug}`}
      className={cn(
        "group relative flex min-w-0 flex-col justify-between overflow-hidden rounded-2xl bg-forest p-4 text-cream sm:p-6",
        className,
      )}
    >
      <CoverMedia
        src={destination.coverImageUrl}
        alt={`${destination.name}, ${destination.province}`}
        sizes={
          feature
            ? "(max-width: 1024px) 100vw, 58vw"
            : "(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 22vw"
        }
        drift={feature}
        className={cn(
          "transition-[transform,filter] duration-200 ease-out",
          "group-hover:brightness-[1.04]",
          !feature && "group-hover:scale-[1.04]",
        )}
      />
      <span
        aria-hidden
        className="absolute inset-0 bg-gradient-to-t from-forest via-forest/40 to-forest/0"
      />
      <span
        aria-hidden
        className="absolute inset-0 bg-forest/10 transition-colors duration-500 group-hover:bg-forest/0"
      />

      <div className="relative z-10 flex min-w-0 items-start justify-between gap-2">
        <span className="max-w-[70%] truncate rounded-full bg-cream/95 px-2.5 py-1 text-[0.58rem] font-bold uppercase tracking-[0.12em] text-forest backdrop-blur-sm sm:px-3 sm:py-1.5 sm:text-[0.6rem]">
          {destination.category}
        </span>
        {size !== "small" && (
          <span
            aria-hidden
            className="shrink-0 rounded-full bg-forest/55 px-2.5 py-1.5 font-heading text-[0.6rem] font-semibold tracking-[0.14em] text-cream/90 backdrop-blur-sm"
          >
            {String(index + 1).padStart(2, "0")}
          </span>
        )}
      </div>

      <div className="relative z-10 min-w-0">
        {destination.province !== destination.name && (
          <p className="flex min-w-0 items-center gap-1.5 text-[0.68rem] font-medium text-cream/80">
            <MapPin className="size-3 shrink-0 text-lime" aria-hidden />
            <span className="truncate">{destination.province}</span>
          </p>
        )}
        <h3
          className={cn(
            "line-clamp-2 font-heading font-semibold leading-[1.05] tracking-[-0.045em] text-cream",
            destination.province !== destination.name && "mt-1.5",
            feature
              ? "text-[clamp(2rem,8vw,3.5rem)]"
              : size === "medium"
                ? "text-[clamp(1.45rem,1.7vw,1.7rem)]"
                : "text-[1.25rem] sm:text-[1.3rem]",
          )}
        >
          {destination.name}
        </h3>
        {feature && (
          <p className="mt-3 line-clamp-2 max-w-md text-sm leading-6 text-cream/80">
            {destination.description}
          </p>
        )}

        <div
          className={cn(
            "mt-4 flex items-center gap-3",
            size === "small" ? "justify-end" : "justify-between",
          )}
        >
          {size !== "small" && (
            <p className="text-[0.68rem] text-cream/75">
              {destination.templateCount > 0
                ? pluralize(destination.templateCount, "community route")
                : "No routes yet"}
            </p>
          )}
          <span
            aria-hidden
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

export function DestinationBento({
  destinations,
}: {
  destinations: DestinationWithCount[];
}) {
  const [feature, ...rest] = destinations;
  const hasFullBento = destinations.length >= 6;

  return (
    <section className="relative overflow-hidden bg-background">
      <div className="mx-auto w-full max-w-[1320px] px-5 py-16 sm:px-8 sm:py-20 lg:py-24">
        <HomeSectionHeading
          eyebrow="Explore destinations"
          title="START YOUR JOURNEY."
          description="From temple dawns to island afternoons. Start with one place, then find the routes travelers built around it."
          href="/explore"
          linkLabel="View all destinations"
        />

        {feature ? (
          hasFullBento ? (
            <div
              data-destination-bento
              className="mt-9 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-12 lg:grid-rows-[320px_240px]"
            >
              <DestinationBentoCard
                destination={feature}
                index={0}
                size="feature"
                className="h-[280px] sm:col-span-2 sm:h-[320px] lg:col-span-6 lg:row-span-2 lg:h-full"
              />
              {rest.slice(0, 5).map((destination, index) => {
                const medium = index < 2;
                return (
                  <DestinationBentoCard
                    key={destination.id}
                    destination={destination}
                    index={index + 1}
                    size={medium ? "medium" : "small"}
                    className={cn(
                      "lg:h-full",
                      medium
                        ? "h-[200px] sm:h-[220px] lg:col-span-3"
                        : index === 4
                          ? "h-[180px] sm:col-span-2 sm:h-[200px] lg:col-span-2"
                          : "h-[180px] sm:h-[200px] lg:col-span-2",
                    )}
                  />
                );
              })}
            </div>
          ) : (
            <div
              data-destination-bento
              className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
            >
              {destinations.map((destination, index) => (
                <DestinationBentoCard
                  key={destination.id}
                  destination={destination}
                  index={index}
                  size={index === 0 ? "feature" : "medium"}
                  className={cn(
                    "h-[280px]",
                    index === 0 && "sm:col-span-2 sm:h-[360px] lg:col-span-2",
                  )}
                />
              ))}
            </div>
          )
        ) : (
          <div className="mt-9 flex min-h-[280px] flex-col items-center justify-center rounded-[1.5rem] border border-dashed border-border bg-secondary px-6 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-lime text-forest">
              <MapPin className="size-5" aria-hidden />
            </span>
            <h3 className="display mt-4 text-2xl text-foreground">
              The atlas is being drawn.
            </h3>
            <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
              Destinations will appear here as they are published. In the meantime,
              browse the community routes already on the map.
            </p>
            <Link
              href="/templates"
              className="mt-5 inline-flex h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Browse templates
              <ArrowUpRight className="size-4" aria-hidden />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
