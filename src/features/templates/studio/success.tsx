import Link from "next/link";
import { ArrowRight, Check, ExternalLink, Plus, Route } from "lucide-react";

export function StudioSuccess({
  slug,
  title,
  activityCount,
  dayCount,
}: {
  slug?: string;
  title: string;
  activityCount: number;
  dayCount: number;
}) {
  return (
    <section
      aria-labelledby="studio-success-heading"
      className="relative overflow-hidden rounded-[1.75rem] border border-border bg-forest p-6 text-cream sm:p-10"
    >
      <span
        aria-hidden
        className="pointer-events-none absolute -right-20 -top-24 size-72 rounded-full border-[36px] border-lime/10"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute -bottom-24 -left-16 size-64 rounded-full border-[30px] border-cream/5"
      />
      <div className="relative max-w-2xl">
        <span className="flex size-12 items-center justify-center rounded-full bg-lime text-forest">
          <Check aria-hidden className="size-6" />
        </span>
        <p className="mt-5 text-[0.6rem] font-bold uppercase tracking-[0.18em] text-lime">
          Published
        </p>
        <h2
          id="studio-success-heading"
          className="mt-2 font-heading text-[clamp(2rem,5vw,3.4rem)] font-semibold leading-[0.98] tracking-[-0.05em] text-cream"
        >
          Your route is out there.
        </h2>
        <p className="mt-3 max-w-xl text-sm leading-6 text-cream/75">
          {title ? `“${title}”` : "Your template"} is now part of the community
          library. Travelers can open it, save the ideas, and make the trip their
          own.
        </p>

        <div className="mt-4 flex flex-wrap gap-2 text-[0.65rem] text-cream/75">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-cream/15 bg-cream/10 px-2.5 py-1.5">
            <Route aria-hidden className="size-3 text-lime" />
            {dayCount} {dayCount === 1 ? "day" : "days"}
          </span>
          <span className="rounded-full border border-cream/15 bg-cream/10 px-2.5 py-1.5">
            {activityCount} {activityCount === 1 ? "stop" : "stops"}
          </span>
        </div>

        <div className="mt-6 flex flex-col gap-2 sm:flex-row">
          {slug && (
            <Link
              href={`/templates/${slug}`}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-lime px-5 text-sm font-semibold text-forest transition-colors hover:bg-lime-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime"
            >
              View template
              <ExternalLink aria-hidden className="size-4" />
            </Link>
          )}
          <Link
            href="/my-trips?tab=my-templates"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-cream/20 bg-cream/10 px-5 text-sm font-semibold text-cream transition-colors hover:bg-cream/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime"
          >
            My templates
            <ArrowRight aria-hidden className="size-4" />
          </Link>
          <Link
            href="/templates/create"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-medium text-cream/80 transition-colors hover:text-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime"
          >
            <Plus aria-hidden className="size-4" />
            Create another
          </Link>
        </div>
      </div>
    </section>
  );
}
