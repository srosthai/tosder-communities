import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Compass, Sparkles } from "lucide-react";
import { HOME_IMAGES } from "./home-assets";

export function HomeCta({
  createHref,
  signedIn,
}: {
  createHref: string;
  signedIn: boolean;
}) {
  return (
    <section className="bg-background">
      <div className="mx-auto w-full max-w-[1320px] px-4 pb-16 sm:px-8 sm:pb-20 lg:pb-24">
        <div
          data-cta
          className="relative isolate overflow-hidden rounded-[1.5rem] bg-lime px-6 py-10 text-forest sm:px-10 sm:py-12 lg:px-14 lg:py-16"
        >
          <span
            aria-hidden
            className="pointer-events-none absolute -right-20 -top-28 size-80 rounded-full border-[30px] border-forest/10"
          />
          <span
            aria-hidden
            className="pointer-events-none absolute -bottom-24 left-1/3 size-56 rounded-full bg-white/25"
          />
          <span
            aria-hidden
            className="pointer-events-none absolute bottom-6 left-8 hidden size-24 rounded-full bg-lavender/70 blur-sm md:block"
          />
          <svg
            aria-hidden
            viewBox="0 0 160 60"
            className="pointer-events-none absolute right-[32%] top-8 hidden w-40 text-forest/45 lg:block"
            fill="none"
          >
            <path
              d="M4 48C34 12 66 8 88 28c14 12 30 15 64-8"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeDasharray="1 8"
            />
            <path
              d="m143 16 12 2-7 9"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>

          <div className="relative grid items-center gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full bg-forest px-3.5 py-2 text-[0.62rem] font-bold uppercase tracking-[0.16em] text-lime">
                <Sparkles className="size-3" aria-hidden />
                Your turn
              </p>

              <h2 className="display mt-6 text-[clamp(2.9rem,5.4vw,5.4rem)] leading-[0.88]">
                <span data-cta-line className="block">
                  Your route
                </span>
                <span data-cta-line className="block">
                  belongs here.
                </span>
              </h2>

              <p className="mt-5 max-w-lg text-sm leading-7 text-forest/80 sm:text-[0.95rem]">
                Turn the trip you already know into a reusable plan. Add the real
                days, costs, and small details another traveler will thank you for.
              </p>

              <div
                data-cta-actions
                className="mt-7 flex flex-wrap items-center gap-3"
              >
                <Link
                  href={createHref}
                  className="group inline-flex h-12 items-center gap-2 rounded-full bg-forest pl-6 pr-2 text-sm font-semibold text-cream transition-colors duration-200 hover:bg-forest-deep"
                >
                  Create a template
                  <span
                    aria-hidden
                    className="arrow-orb flex size-8 items-center justify-center rounded-full bg-lime text-forest"
                  >
                    <ArrowUpRight className="size-4" />
                  </span>
                </Link>
                <Link
                  href="/templates"
                  className="inline-flex h-12 items-center gap-2 rounded-full border border-forest/25 px-5 text-sm font-semibold text-forest transition-colors duration-200 hover:border-forest/45 hover:bg-white/40"
                >
                  <Compass className="size-4" aria-hidden />
                  Start with a route
                </Link>
              </div>

              <p className="mt-4 text-[0.68rem] leading-5 text-forest/70">
                {signedIn
                  ? "Free to create. Keep it as a private draft until you are ready."
                  : "You will sign in first, then land straight in the template builder."}
              </p>
            </div>

            <div className="relative mx-auto w-full max-w-[21rem] lg:max-w-none">
              <div className="relative mx-auto size-56 rotate-[3deg] sm:size-64 lg:size-[19rem]">
                <span
                  aria-hidden
                  className="absolute -inset-4 rounded-full border-2 border-dashed border-forest/25"
                />
                <div
                  data-cta-photo
                  className="relative size-full overflow-hidden rounded-full border-[9px] border-white bg-mist shadow-float"
                >
                  <Image
                    src={HOME_IMAGES.palace}
                    alt="The golden spires and yellow façade of the Royal Palace in Phnom Penh"
                    fill
                    sizes="(max-width: 1024px) 256px, 304px"
                    className="object-cover"
                  />
                </div>
                <span
                  aria-hidden
                  className="absolute -right-3 bottom-4 flex size-12 items-center justify-center rounded-full bg-lavender text-forest shadow-card"
                >
                  <Compass className="size-5" />
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
