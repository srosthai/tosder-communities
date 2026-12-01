import Link from "next/link";
import {
  ArrowDown,
  ArrowUpRight,
  Compass,
  Share2,
  SlidersHorizontal,
} from "lucide-react";
import { cn } from "@/lib/utils";

const steps = [
  {
    number: "01",
    title: "Explore",
    description:
      "Start with a place or a feeling. Browse real destinations and see the routes travelers actually took.",
    icon: Compass,
  },
  {
    number: "02",
    title: "Customize",
    description:
      "Copy a route into My Trips, then change the days, stops, pace, and budget until it fits you.",
    icon: SlidersHorizontal,
  },
  {
    number: "03",
    title: "Share",
    description:
      "Publish your own version with real costs and practical notes so the next traveler starts ahead.",
    icon: Share2,
  },
];

function AngkorDecoration() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 720 280"
      fill="none"
      className="pointer-events-none absolute -right-10 bottom-0 w-[34rem] max-w-[55vw] text-lime/[0.09] sm:w-[40rem] lg:w-[48rem]"
    >
      <path
        d="M0 254c56 0 84-8 118-8v-12h24v-10h22v-10h20v38h34v-38h20v10h22v10h24v12c34 0 58 8 114 8v12H0v-12Z"
        fill="currentColor"
        opacity=".55"
      />
      <path
        d="M164 242V158l14-18v-14l10-14 10 14v14l14 18v84h-48Z"
        fill="currentColor"
      />
      <path
        d="M246 242V112l18-22V68l12-20 12 20v22l18 22v130h-60Z"
        fill="currentColor"
      />
      <path
        d="M338 242V86l20-26V36l13-22 13 22v24l20 26v156h-66Z"
        fill="currentColor"
      />
      <path
        d="M454 242V124l17-22V78l11-18 11 18v24l17 22v118h-56Z"
        fill="currentColor"
      />
      <path
        d="M548 242v-76l12-16v-12l9-12 9 12v12l12 16v76h-42Z"
        fill="currentColor"
      />
      <path
        d="M40 242C16 206 22 168 62 144c-26 38-27 70-10 98H40ZM58 242c14-46 44-74 88-88-40 32-56 60-58 88H58Z"
        fill="currentColor"
      />
      <path
        d="M626 242c-19-38-14-72 24-100-18 36-17 70-4 100h-20ZM644 242c12-32 34-52 62-58-25 20-40 38-42 58h-20Z"
        fill="currentColor"
      />
    </svg>
  );
}

function StepConnector({ flip = false }: { flip?: boolean }) {
  return (
    <div aria-hidden className="hidden items-center justify-center pt-8 lg:flex">
      <svg width="82" height="34" viewBox="0 0 82 34" fill="none">
        <path
          d={
            flip
              ? "M3 7C25 7 33 27 79 27"
              : "M3 27C25 27 33 7 79 7"
          }
          stroke="#C5F36B"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeDasharray="1 7"
          opacity=".8"
        />
        <path
          d={flip ? "M68 22l11 5-8 4" : "M68 2l11 5-8 4"}
          stroke="#C5F36B"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity=".8"
        />
      </svg>
    </div>
  );
}

export function TravelSteps() {
  return (
    <section
      id="how-it-works"
      className="on-dark relative isolate scroll-mt-24 overflow-hidden border-y border-cream/10 bg-forest text-cream"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 -top-32 size-[34rem] rounded-full bg-lime/10 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -left-28 top-1/3 size-80 rounded-full bg-lavender/10 blur-3xl"
      />
      <AngkorDecoration />

      <div className="relative mx-auto w-full max-w-[1320px] px-5 py-16 sm:px-8 sm:py-20 lg:py-24">
        <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end lg:gap-12">
          <div data-scroll-heading className="max-w-3xl">
            <p className="inline-flex items-center gap-2.5 text-[0.66rem] font-bold uppercase tracking-[0.2em] text-lime">
              <span aria-hidden className="size-1.5 rounded-full bg-lime" />
              Plan, customize, share
            </p>
            <h2 className="display mt-4 text-[clamp(2.9rem,5.8vw,5.6rem)] text-cream">
              Travel your <span className="text-outline-light">way.</span>
            </h2>
            <p className="mt-5 max-w-xl text-sm leading-7 text-cream/75 sm:text-[0.95rem]">
              A route is a starting point, not a rule book. Copy one, bend it
              around your own days, then leave a better version for the next
              traveler.
            </p>
          </div>

          <a
            href="#how-it-works-steps"
            className="group inline-flex h-12 w-fit items-center gap-3 rounded-full bg-lime py-1.5 pl-5 pr-1.5 text-sm font-semibold text-forest transition-colors duration-200 hover:bg-lime-deep"
          >
            How it works
            <span
              aria-hidden
              className="flex size-9 items-center justify-center rounded-full bg-forest text-lime transition-transform duration-200 group-hover:translate-y-0.5"
            >
              <ArrowDown className="size-4" />
            </span>
          </a>
        </div>

        <div
          id="how-it-works-steps"
          data-steps-grid
          className="mt-12 grid scroll-mt-24 gap-3 lg:grid-cols-[1fr_82px_1fr_82px_1fr] lg:gap-0"
        >
          {steps.map((step, index) => (
            <div key={step.number} className="contents">
              <article
                data-reveal
                className={cn(
                  "relative overflow-hidden rounded-[1.5rem] border border-cream/15 bg-cream/[0.045] p-6 sm:p-7",
                  "min-h-[240px] lg:min-h-[270px]",
                )}
              >
                <div className="flex items-start justify-between gap-4">
                  <span className="flex size-12 items-center justify-center rounded-full bg-lime text-forest">
                    <step.icon className="size-5" aria-hidden />
                  </span>
                  <span className="font-heading nums text-xs font-semibold tracking-[0.16em] text-lime">
                    {step.number}
                  </span>
                </div>
                <h3 className="mt-10 font-heading text-[1.65rem] font-semibold tracking-[-0.04em] text-cream">
                  {step.title}
                </h3>
                <p className="mt-3 max-w-sm text-sm leading-7 text-cream/75">
                  {step.description}
                </p>
              </article>
              {index < steps.length - 1 && <StepConnector flip={index === 1} />}
            </div>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-cream/12 pt-6">
          <p className="max-w-xl text-xs leading-5 text-cream/70">
            Every published route keeps its creator credit. Engagement counts are
            seeded demonstration data in this MVP.
          </p>
          <Link
            href="/templates"
            className="group inline-flex min-h-11 items-center gap-1.5 text-xs font-semibold text-lime"
          >
            Start from a real route
            <ArrowUpRight
              aria-hidden
              className="size-3.5 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </Link>
        </div>
      </div>
    </section>
  );
}
