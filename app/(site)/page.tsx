import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, MapPin, Route } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LoomMark } from "@/components/brand/loom-mark";
import { CreatorCard } from "@/components/creator-card";
import { ProvinceTile } from "@/components/province-tile";
import { SectionHeading } from "@/components/shared/section-heading";
import { TemplateCard } from "@/components/template-card";
import {
  creators,
  latestTemplates,
  money,
  provinces,
} from "@/lib/data";

export default function HomePage() {
  const featured = latestTemplates[0];
  const compactRoutes = latestTemplates.slice(1, 3);
  const gridRoutes = latestTemplates.slice(3, 6);

  return (
    <>
      <section className="relative isolate overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_78%_18%,rgba(201,162,39,0.07),transparent_38%)]" />
        <div className="pointer-events-none absolute -right-28 top-24 hidden size-[420px] rounded-full border border-gold/15 lg:block" />
        <div className="pointer-events-none absolute -right-10 top-40 hidden size-[260px] rounded-full border border-teal/10 lg:block" />

        <div className="relative mx-auto w-full max-w-[1240px] px-5 pb-16 pt-10 sm:px-8 lg:pb-24 lg:pt-16">
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-6 lg:pr-4">
              <h1 className="reveal max-w-[11ch] font-display text-[clamp(2.9rem,5.2vw,4.7rem)] leading-[0.98] tracking-[-0.025em] text-ink">
                Discover real Cambodia travel templates
              </h1>

              <p className="reveal reveal-delay-2 mt-6 max-w-[47ch] text-[1.02rem] leading-8 text-stone">
                Ready-to-use itineraries shared by travelers who actually went.
                Real budgets, honest pacing, and the small details that make a
                route work.
              </p>

              <div className="reveal reveal-delay-3 mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Button
                  className="h-12 rounded-full bg-gold px-6 text-[0.95rem] font-semibold text-ink shadow-gold transition-all hover:bg-gold-dark hover:shadow-[0_16px_36px_-18px_rgba(201,162,39,.7)]"
                  render={<Link href="/explore" />}
                >
                  Explore templates
                  <ArrowRight className="size-4" />
                </Button>
                <Button
                  variant="outline"
                  className="h-12 rounded-full border-teal/35 bg-transparent px-6 text-[0.95rem] font-semibold text-teal hover:border-teal hover:bg-teal-soft"
                  render={<Link href="/create" />}
                >
                  Share your trip
                </Button>
              </div>

              <div className="reveal reveal-delay-3 mt-10 flex items-center gap-4 border-t border-line/80 pt-6">
                <div className="flex -space-x-2">
                  {creators.slice(0, 4).map((creator) => (
                    <Image
                      key={creator.id}
                      src={creator.avatar}
                      alt=""
                      width={36}
                      height={36}
                      className="size-9 rounded-full border-2 border-sand object-cover"
                    />
                  ))}
                </div>
                <p className="max-w-[26ch] text-xs leading-5 text-stone">
                  Routes from travelers who really went, not tour desks.
                </p>
              </div>
            </div>

            <div className="reveal reveal-delay-2 lg:col-span-6">
              <div className="relative mx-auto max-w-[560px]">
                <div className="hero-image relative aspect-[4/5] overflow-hidden rounded-[24px] bg-sand-deep shadow-[0_36px_80px_-40px_rgba(28,25,23,.4)]">
                  <Image
                    src="/images/angkor-dawn.webp"
                    alt="The towers of Angkor Wat reflected in the pond at dawn"
                    fill
                    sizes="(max-width: 1024px) 100vw, 48vw"
                    loading="eager"
                    preload
                    className="object-cover"
                  />
                  <span className="absolute inset-0 bg-gradient-to-t from-ink/30 via-transparent to-transparent" />
                  <span className="absolute right-4 top-4 rounded-full border border-white/30 bg-ink/35 px-3 py-1.5 text-[0.68rem] font-medium text-white backdrop-blur">
                    Siem Reap · 05:42
                  </span>
                </div>

                <div className="absolute -bottom-6 left-4 right-4 sm:left-7 sm:right-auto sm:w-[330px]">
                  <Link
                    href={`/template/${featured.id}`}
                    className="group block rounded-2xl border border-line bg-white/97 p-5 shadow-lift backdrop-blur transition-transform duration-300 hover:-translate-y-1"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <span className="text-[0.68rem] font-semibold text-teal">
                        Featured route
                      </span>
                      <span className="nums text-[0.68rem] text-stone">
                        SR · 03
                      </span>
                    </div>
                    <p className="mt-2.5 font-display text-[1.28rem] leading-[1.12] text-ink">
                      {featured.title}
                    </p>
                    <div className="mt-3 flex items-center gap-2 border-t border-dashed border-line pt-3 text-xs text-stone">
                      <span className="nums flex items-center gap-1">
                        <Route className="size-3 text-teal" />
                        {featured.days} days
                      </span>
                      <span aria-hidden>·</span>
                      <span className="nums">{money(featured.budget)}</span>
                      <span aria-hidden>·</span>
                      <span>{featured.style}</span>
                      <ArrowUpRight className="ml-auto size-4 text-stone transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-teal" />
                    </div>
                  </Link>
                </div>
              </div>
              <p className="mt-12 flex items-center justify-end gap-1.5 text-[0.7rem] text-stone sm:mt-10">
                <MapPin className="size-3" />
                Photo:{" "}
                <a
                  href={featured.coverCreditUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="underline decoration-line underline-offset-2 hover:text-teal"
                >
                  {featured.coverCredit}
                </a>
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-line/70 py-16 sm:py-20">
        <div className="mx-auto w-full max-w-[1240px] px-5 sm:px-8">
          <SectionHeading
            title="Travelers worth following."
            description="Ranked by the routes people use and save, not by how loudly they post."
            href="/explore"
            linkLabel="See all routes"
          />
          <div className="no-scrollbar mt-9 flex snap-x gap-4 overflow-x-auto pb-2">
            {creators.slice(0, 5).map((creator) => (
              <CreatorCard key={creator.id} creator={creator} />
            ))}
            <Link
              href="/create"
              className="group flex w-[260px] shrink-0 snap-start flex-col justify-between rounded-2xl border border-dashed border-teal/30 bg-teal-soft/45 p-5 transition-colors hover:bg-teal-soft"
            >
              <LoomMark className="size-9" />
              <div>
                <p className="font-display text-[1.3rem] leading-tight text-ink">
                  Add your own thread.
                </p>
                <p className="mt-2 text-xs leading-5 text-stone">
                  Publish a route and join the next ranking.
                </p>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-teal">
                  Share a trip
                  <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </span>
              </div>
            </Link>
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-20">
        <div className="mx-auto w-full max-w-[1240px] px-5 sm:px-8">
          <SectionHeading
            title="Routes worth copying."
            description="Read the cost before the caption. Every template opens into a day-by-day plan."
            href="/explore"
            linkLabel="Explore all templates"
          />

          <div className="mt-9 grid gap-6 lg:grid-cols-12">
            <TemplateCard
              template={featured}
              variant="featured"
              className="lg:col-span-7"
            />
            <div className="flex flex-col gap-4 lg:col-span-5">
              {compactRoutes.map((template) => (
                <TemplateCard
                  key={template.id}
                  template={template}
                  variant="compact"
                />
              ))}
              <div className="relative flex flex-1 flex-col justify-between overflow-hidden rounded-2xl bg-teal p-5 text-white">
                <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold/70 to-transparent" />
                <div className="relative flex items-start justify-between gap-4">
                  <div>
                    <p className="font-display text-[1.45rem] leading-tight">
                      Start with the budget.
                    </p>
                    <p className="mt-2 max-w-[30ch] text-xs leading-5 text-white/90">
                      Filter by days, province, and travel style. No account
                      needed.
                    </p>
                  </div>
                  <LoomMark className="size-8 shrink-0" tone="white" />
                </div>
                <Link
                  href="/explore"
                  className="relative mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-white underline decoration-white/30 underline-offset-4 transition-colors hover:decoration-white"
                >
                  Open Explore
                  <ArrowUpRight className="size-4" />
                </Link>
              </div>
            </div>
          </div>

          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {gridRoutes.map((template) => (
              <TemplateCard key={template.id} template={template} />
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-line/70 py-16 sm:py-20">
        <div className="mx-auto w-full max-w-[1240px] px-5 sm:px-8">
          <SectionHeading
            title="Start with a place."
            description="Each province has its own pace. Pick one and see how travelers actually move through it."
            href="/explore"
            linkLabel="Browse the atlas"
          />
          <div className="mt-9 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-6">
            {provinces.slice(0, 6).map((province) => (
              <ProvinceTile key={province.slug} province={province} />
            ))}
          </div>
        </div>
      </section>

      <section className="pb-20 pt-4 sm:pb-24">
        <div className="mx-auto w-full max-w-[1240px] px-5 sm:px-8">
          <div className="overflow-hidden rounded-2xl border border-line bg-white">
            <div className="grid lg:grid-cols-[0.9fr_1.4fr]">
              <div className="relative min-h-[220px] overflow-hidden bg-teal p-8 text-white sm:p-10">
                <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold/70 to-transparent" />
                <div className="relative flex h-full flex-col justify-between gap-8">
                  <LoomMark className="size-10" tone="white" />
                  <div>
                    <p className="font-display text-[1.9rem] leading-[1.08]">
                      A route is better when it has already been walked.
                    </p>
                  </div>
                </div>
              </div>
              <div className="grid divide-y divide-line sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                {[
                  {
                    n: "01",
                    title: "Find a fit",
                    copy: "Filter by province, days, budget, and travel style.",
                  },
                  {
                    n: "02",
                    title: "Read the day",
                    copy: "See stops, timing, costs, and the practical tips.",
                  },
                  {
                    n: "03",
                    title: "Make it yours",
                    copy: "Save it, change the pace, and take the route with you.",
                  },
                ].map((step) => (
                  <div key={step.n} className="p-6 sm:p-7">
                    <p className="nums font-display text-[1.7rem] leading-none text-gold-ink">
                      {step.n}
                    </p>
                    <h3 className="mt-5 text-[0.98rem] font-semibold text-ink">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-[0.82rem] leading-6 text-stone">
                      {step.copy}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
