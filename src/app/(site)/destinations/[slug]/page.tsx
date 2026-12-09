import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, MapPin, Route } from "lucide-react";
import { ProvinceAtlasMap } from "@/components/maps/province-atlas-map";
import { SectionHeading, EmptyState } from "@/components/shared/ui";
import { TemplateCard } from "@/components/shared/cards";
import { getViewerId } from "@/lib/auth";
import {
  getDestinationBySlug,
  getPublishedTemplates,
} from "@/db/queries";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const destination = await getDestinationBySlug(slug);
  if (!destination) return { title: "Destination not found" };
  return {
    title: destination.name,
    description: destination.description,
  };
}

export default async function DestinationPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const destination = await getDestinationBySlug(slug);
  if (!destination) notFound();

  const viewerId = await getViewerId();
  const related = await getPublishedTemplates(
    { province: destination.province, limit: 3 },
    viewerId,
  );

  return (
    <div>
      <section className="relative overflow-hidden bg-secondary">
        <div
          aria-hidden
          className="pointer-events-none absolute -left-24 top-10 size-72 rounded-full bg-lime/40 blur-3xl"
        />
        <div className="relative mx-auto w-full max-w-[1320px] px-5 pb-8 pt-4 sm:px-8 sm:pb-20 sm:pt-10">
          <Link
            href="/explore"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground/70 transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-3.5" />
            Explore destinations
          </Link>

          <div className="mt-8 grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-14">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-forest px-3 py-1.5 text-[0.62rem] font-bold uppercase tracking-[0.12em] text-lime">
                  {destination.category}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-[0.68rem] font-medium text-foreground/70">
                  <MapPin className="size-3 text-travel-deep" />
                  {destination.capital ? `${destination.capital}` : destination.province}
                  {destination.nameKm ? ` · ${destination.nameKm}` : ""}
                </span>
              </div>

              <h1 className="mt-4 font-heading text-[2.15rem] font-bold leading-[0.98] tracking-[-0.045em] text-foreground sm:mt-5 sm:text-[clamp(2.8rem,6vw,5.8rem)] sm:uppercase sm:leading-[0.86] sm:tracking-[-0.06em]">
                {destination.name}
              </h1>
              <p className="mt-5 max-w-xl text-sm leading-7 text-foreground/70 sm:text-base sm:leading-8">
                {destination.description}
              </p>

              <div className="mt-7 flex flex-wrap gap-2.5">
                <Link
                  href={`/templates?province=${encodeURIComponent(destination.province)}`}
                  className="group inline-flex h-12 items-center gap-2 rounded-full bg-primary pl-6 pr-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
                >
                  Find a route through here
                  <span className="arrow-orb flex size-8 items-center justify-center rounded-full bg-lime text-forest">
                    <ArrowUpRight className="size-4" />
                  </span>
                </Link>
                <Link
                  href="/explore"
                  className="inline-flex h-12 items-center rounded-full border border-border px-5 text-sm font-semibold text-foreground transition-colors hover:border-foreground/30 hover:bg-muted"
                >
                  More places
                </Link>
              </div>

              <dl className="mt-8 grid max-w-lg grid-cols-2 gap-3 border-t border-border pt-5 sm:grid-cols-3">
                <div>
                  <dt className="text-[0.6rem] font-bold uppercase tracking-[0.16em] text-foreground/70">
                    Capital
                  </dt>
                  <dd className="mt-1 font-heading text-sm font-semibold text-foreground">
                    {destination.capital ?? destination.province}
                  </dd>
                </div>
                <div>
                  <dt className="text-[0.6rem] font-bold uppercase tracking-[0.16em] text-foreground/70">
                    Region
                  </dt>
                  <dd className="mt-1 font-heading text-sm font-semibold text-foreground">
                    {destination.region ?? destination.category}
                  </dd>
                </div>
                <div>
                  <dt className="text-[0.6rem] font-bold uppercase tracking-[0.16em] text-foreground/70">
                    Population
                  </dt>
                  <dd className="mt-1 font-heading text-sm font-semibold text-foreground">
                    {destination.population
                      ? `${destination.population.toLocaleString("en-US")}${destination.populationYear ? ` · ${destination.populationYear}` : ""}`
                      : "—"}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="relative">
              <div className="relative aspect-[4/5] overflow-hidden rounded-[2.5rem_2.5rem_2.5rem_7rem] border-[8px] border-card bg-muted shadow-float">
                {destination.code ? (
                  <ProvinceAtlasMap highlightSlug={destination.slug} className="absolute inset-0" />
                ) : (
                <Image
                  src={destination.coverImageUrl}
                  alt=""
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 45vw"
                  className="object-cover"
                />
                )}
                <span className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-forest/70 to-transparent" />
                <span className="absolute bottom-5 left-5 inline-flex items-center gap-1.5 rounded-full bg-card/95 px-3 py-1.5 text-[0.66rem] font-semibold text-foreground backdrop-blur">
                  <MapPin className="size-3 text-travel-deep" />
                  {destination.name}, Cambodia
                </span>
              </div>
              <div
                aria-hidden
                className="absolute -bottom-5 -left-5 hidden size-24 items-center justify-center rounded-full bg-lime text-forest shadow-float sm:flex"
              >
                <Route className="size-8" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {destination.code ? (
        <section className="mx-auto w-full max-w-[1320px] px-5 py-14 sm:px-8">
          <SectionHeading
            eyebrow="Province record"
            title="The shape and the facts."
            description="The outline is the supplied boundary. Population is the 2019 census. Area is a published figure, not calculated from the map."
          />
          <dl className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["Map code", destination.code],
              ["Khmer", destination.nameKm],
              ["Area", destination.areaKm2 ? `${destination.areaKm2.toLocaleString("en-US")} km²` : null],
              ["Borders", destination.borders?.length ? destination.borders.join(", ") : null],
            ].map(([label, value]) => (
              <div key={label} className="rounded-2xl border border-border bg-card p-4">
                <dt className="text-[0.6rem] font-bold uppercase tracking-[0.16em] text-foreground/70">{label}</dt>
                <dd className="mt-2 text-sm font-semibold leading-6 text-foreground">{value ?? "—"}</dd>
              </div>
            ))}
          </dl>
          {destination.travelTips ? (
            <p className="mt-4 max-w-3xl text-sm leading-7 text-foreground/70">{destination.travelTips}</p>
          ) : null}
        </section>
      ) : null}

      <section className="mx-auto w-full max-w-[1320px] px-5 py-14 sm:px-8 sm:py-20">
        <SectionHeading
          eyebrow="Nearby routes"
          title="Routes through this province."
          description="Published templates from the community that pass through this province."
          href={`/templates?province=${encodeURIComponent(destination.province)}`}
          linkLabel={`All ${destination.province} routes`}
        />
        {related.length > 0 ? (
          <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((template) => (
              <TemplateCard key={template.id} template={template} />
            ))}
          </div>
        ) : (
          <div className="mt-7">
            <EmptyState
              icon={<Route className="size-7" />}
              title="No published route here yet"
              description="This destination is on the map, but nobody has published a template through it yet."
              actionHref="/templates/create"
              actionLabel="Create the first route"
            />
          </div>
        )}
      </section>
    </div>
  );
}
