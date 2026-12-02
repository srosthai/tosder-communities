import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowUpRight, Compass, MapPinned, Route } from "lucide-react";
import { Wordmark } from "@/components/brand/tosder-mark";
import { ThemeSwitcher } from "@/components/theme/theme-switcher";

const points = [
  {
    icon: Compass,
    copy: "Find a plan that matches your pace.",
  },
  {
    icon: Route,
    copy: "Copy it into your own editable trip.",
  },
  {
    icon: MapPinned,
    copy: "Share the route that worked for you.",
  },
];

export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh bg-secondary lg:grid lg:grid-cols-[1.05fr_0.95fr]">
      <style>{`
        .cl-socialButtons, .cl-socialButtonsRoot, .cl-dividerRow, .cl-footerItem { display: none !important; }
        form .cl-formFieldInput {
          height: 2.75rem !important;
          max-height: 2.75rem !important;
          font-size: 0.875rem !important;
          border-radius: 0.9rem !important;
        }
        form .cl-formFieldInput:focus {
          border-color: var(--ring) !important;
          box-shadow: 0 0 0 3px color-mix(in srgb, var(--ring) 25%, transparent) !important;
        }
        form .cl-formFieldInputShowPasswordButton {
          width: 2.5rem !important;
          height: 2.5rem !important;
        }
        .cl-formButtonPrimary { border-radius: 0.9rem !important; }
        .cl-card, .cl-cardBox { background: transparent !important; }
        .cl-footer { background: transparent !important; }
      `}</style>

      <aside className="relative hidden p-3 lg:block">
        <div className="relative flex min-h-[calc(100dvh-1.5rem)] flex-col justify-between overflow-hidden rounded-[2.25rem] bg-forest p-10 xl:p-12">
          <Image
            src="/images/angkor-hero.webp"
            alt=""
            fill
            priority
            sizes="55vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(24,37,29,0.25)_0%,rgba(24,37,29,0.55)_45%,rgba(24,37,29,0.97)_100%)]" />

          <div className="relative z-10 flex items-center justify-between gap-4">
            <Link href="/" aria-label="TosDer home">
              <Wordmark tone="light" height={38} priority />
            </Link>
            <span className="rounded-full border border-cream/20 bg-forest/30 px-3 py-1.5 text-[0.6rem] font-bold uppercase tracking-[0.16em] text-cream/75 backdrop-blur">
              Made for Cambodia
            </span>
          </div>

          <div className="relative z-10 max-w-xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-lime px-3.5 py-2 text-[0.62rem] font-bold uppercase tracking-[0.16em] text-forest">
              <span className="size-1.5 rounded-full bg-forest" aria-hidden />
              A community atlas of Cambodia
            </span>
            <h2 className="display mt-5 text-[clamp(2.7rem,4.7vw,4.5rem)] text-cream">
              Real routes from{" "}
              <span className="text-lime">people who went.</span>
            </h2>
            <p className="mt-5 max-w-md text-sm leading-7 text-cream/70">
              Discover the places, routes, and small details that make a trip
              worth taking — then make one yours.
            </p>

            <ul className="mt-8 grid max-w-md gap-3">
              {points.map((point) => (
                <li key={point.copy} className="flex items-center gap-3">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-cream/10 text-lime">
                    <point.icon className="size-4" aria-hidden="true" />
                  </span>
                  <span className="text-sm text-cream/75">{point.copy}</span>
                </li>
              ))}
            </ul>
          </div>

          <p className="relative z-10 border-t border-cream/15 pt-6 text-xs leading-5 text-cream/60">
            Photography from the places themselves. Routes from travelers who
            went.
          </p>
        </div>
      </aside>

      <main className="relative flex min-h-dvh flex-col overflow-hidden bg-secondary">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-24 -top-16 size-80 rounded-full bg-lime/35 blur-3xl"
        />

        <header className="relative z-10 flex items-center justify-between gap-4 px-5 py-5 sm:px-8 lg:px-10">
          <Link href="/" aria-label="TosDer home" className="lg:hidden">
            <Wordmark height={32} priority adaptive />
          </Link>
          <p className="hidden text-[0.62rem] font-bold uppercase tracking-[0.16em] text-foreground/70 lg:block">
            Member access
          </p>
          <div className="flex items-center gap-2">
            <ThemeSwitcher />
            <Link
              href="/"
              className="group inline-flex h-10 items-center gap-1.5 rounded-full border border-border bg-card/70 px-4 text-xs font-semibold text-foreground transition-colors hover:bg-card"
            >
              Back to home
              <ArrowUpRight className="size-3.5 transition-transform duration-300 group-hover:rotate-45" />
            </Link>
          </div>
        </header>

        <div className="relative z-10 flex flex-1 items-center justify-center px-5 pb-10 sm:px-8">
          <div className="w-full max-w-[420px]">
            <p className="mb-5 inline-flex items-center gap-2 text-[0.62rem] font-bold uppercase tracking-[0.16em] text-foreground/70">
              <span className="size-1.5 rounded-full bg-lime" aria-hidden />
              Your TosDer account
            </p>
            {children}
            <p className="mt-5 text-center text-[0.68rem] leading-5 text-muted-foreground">
              By continuing, you agree to keep the good routes coming.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
