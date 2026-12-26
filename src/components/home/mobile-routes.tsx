import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SaveTemplateButton } from "@/features/engagement/engagement-buttons";
import type { TemplateCardData } from "@/db/queries";
import { formatCurrency, pluralize } from "@/lib/utils";

function RouteSection({
  title,
  description,
  routes,
  seeAllHref,
}: {
  title: string;
  description: string;
  routes: TemplateCardData[];
  seeAllHref: string;
}) {
  return (
    <section className="px-5 py-6" aria-label={title}>
      <div className="flex items-end justify-between gap-3">
        <div>
          <h2 className="font-heading text-2xl font-bold tracking-[-0.04em]">{title}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        </div>
        <Link href={seeAllHref} className="inline-flex min-h-11 shrink-0 items-center gap-1 whitespace-nowrap text-xs font-semibold">
          See all <ArrowUpRight aria-hidden className="size-4" />
        </Link>
      </div>
      {routes.length ? (
        <div className="no-scrollbar -mx-5 mt-4 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-5 px-5 pb-2">
          {routes.map((route) => (
            <article
              key={route.id}
              className="group relative w-[78%] max-w-[260px] min-w-0 shrink-0 snap-start overflow-hidden rounded-2xl border border-border bg-card focus-within:ring-2 focus-within:ring-ring"
            >
              <div className="relative aspect-[16/10] bg-muted">
                <Link href={`/templates/${route.slug}`} aria-label={`Open ${route.title}`} className="absolute inset-0">
                  <Image
                    src={route.coverImageUrl}
                    alt=""
                    fill
                    sizes="280px"
                    unoptimized={route.coverImageUrl.startsWith("/api/media/")}
                    className="object-cover"
                  />
                </Link>
                <SaveTemplateButton
                  templateId={route.id}
                  initialSaved={route.saved}
                  className="absolute right-2.5 top-2.5 z-10 !size-11 !rounded-full !border-white/50 !bg-forest/55 !px-0 !text-cream backdrop-blur-md hover:!border-lime hover:!text-lime"
                />
              </div>
              <div className="p-3.5">
                <Link href={`/templates/${route.slug}`} className="block">
                  <p className="text-xs text-muted-foreground">{route.province} · {route.category}</p>
                  <h3 className="mt-1 line-clamp-2 font-heading text-base font-semibold leading-snug">{route.title}</h3>
                </Link>
                <p className="mt-2 text-xs text-muted-foreground">
                  {pluralize(route.durationDays, "day")} · {formatCurrency(route.estimatedBudget)} · {route.usageCount} uses
                </p>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <p className="mt-4 rounded-xl border border-border bg-card p-4 text-sm text-muted-foreground">
          No routes available yet. Explore destinations while the community adds more.
        </p>
      )}
    </section>
  );
}

export function MobileRoutes({ popular, suggested }: {
  popular: TemplateCardData[];
  suggested: TemplateCardData[];
}) {
  return (
    <div className="mx-auto max-w-xl lg:hidden">
      <RouteSection title="Popular routes" description="Most-used community routes. Counts may include demo data." routes={popular} seeAllHref="/templates?sort=most-used" />
      <RouteSection title="Suggested routes" description="Recently added routes. Not personalized." routes={suggested} seeAllHref="/templates?sort=latest" />
    </div>
  );
}
