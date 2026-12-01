import Link from "next/link";
import { ArrowRight, Clock3 } from "lucide-react";
import { HomeSectionHeading } from "./section-heading";

const ideas = [
  {
    maxDays: 2,
    eyebrow: "A quick escape",
    title: "Temples before lunch.",
    description:
      "A dawn at Angkor, a market stop, one night by the water. Short routes for a spare day or two.",
    className: "bg-lime",
    accent: "bg-forest text-lime",
  },
  {
    maxDays: 4,
    eyebrow: "The long weekend",
    title: "Two provinces, one pace.",
    description:
      "Enough time to leave the city, settle in, and take the scenic road home. Our sweet spot.",
    className: "bg-lavender",
    accent: "bg-forest text-lavender",
  },
  {
    maxDays: 7,
    eyebrow: "Take the week",
    title: "Room to wander.",
    description:
      "Start with a published plan, then add the days you want. The atlas keeps growing around you.",
    className: "bg-[#FF896B]",
    accent: "bg-forest text-[#FF896B]",
  },
];

export function RouteIdeas() {
  return (
    <section className="bg-background">
      <div className="mx-auto w-full max-w-[1320px] px-5 pb-16 sm:px-8 sm:pb-20 lg:pb-24">
        <HomeSectionHeading
          eyebrow="Match your time"
          title="ROUTE IDEAS FOR YOU."
          description="Pick the time you have. Every idea opens real community templates, filtered by length."
        />

        <div data-route-grid className="mt-9 grid gap-4 lg:grid-cols-3">
          {ideas.map((idea) => (
            <Link
              key={idea.maxDays}
              data-reveal
              href={`/templates?maxDays=${idea.maxDays}`}
              aria-label={`Browse community templates up to ${idea.maxDays} days`}
              className={`group relative flex min-h-[280px] flex-col justify-between overflow-hidden rounded-[1.5rem] p-6 text-forest transition-transform duration-200 hover:-translate-y-1 sm:p-7 ${idea.className}`}
            >
              <span
                aria-hidden
                className="pointer-events-none absolute -right-12 -top-12 size-40 rounded-full border-[20px] border-forest/10"
              />
              <span
                aria-hidden
                className="pointer-events-none absolute -bottom-16 right-10 size-36 rounded-full bg-white/20"
              />

              <div className="relative flex items-start justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-forest/10 px-3 py-1.5 text-[0.6rem] font-bold uppercase tracking-[0.14em] text-forest/85">
                  <Clock3 className="size-3" aria-hidden />
                  {idea.eyebrow}
                </span>
                <span
                  aria-hidden
                  className={`arrow-orb flex size-10 items-center justify-center rounded-full ${idea.accent}`}
                >
                  <ArrowRight className="size-4" />
                </span>
              </div>

              <div className="relative mt-8">
                <p className="flex items-end gap-2">
                  <span className="text-[0.6rem] font-bold uppercase tracking-[0.18em] text-forest">
                    Up to
                  </span>
                  <span className="font-heading nums text-[5.5rem] font-bold leading-[0.75] tracking-[-0.08em]">
                    {String(idea.maxDays).padStart(2, "0")}
                  </span>
                  <span className="pb-1 text-xs font-bold uppercase tracking-[0.16em] text-forest">
                    days
                  </span>
                </p>
                <h3 className="mt-5 font-heading text-2xl font-semibold tracking-[-0.04em]">
                  {idea.title}
                </h3>
                <p className="mt-2 max-w-xs text-sm leading-6 text-forest/80">
                  {idea.description}
                </p>
              </div>
            </Link>
          ))}
        </div>

        <p className="mt-5 text-xs leading-5 text-muted-foreground">
          Filters use the atlas&apos;s supported “maximum days” option, so each
          route includes shorter trips too.
        </p>
      </div>
    </section>
  );
}
