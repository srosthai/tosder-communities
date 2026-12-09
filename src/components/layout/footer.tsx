import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Wordmark } from "@/components/brand/tosder-mark";
import { FooterLandscape } from "@/components/layout/footer-landscape";
import { getOptionalProfile } from "@/lib/auth";
import type { SiteSettings } from "@/lib/settings";

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <li>
      <Link
        href={href}
        className="inline-flex min-h-11 items-center rounded-sm text-sm text-cream/75 transition-colors duration-200 hover:text-lime"
      >
        {children}
      </Link>
    </li>
  );
}

export async function SiteFooter({ settings }: { settings: SiteSettings }) {
  const profile = await getOptionalProfile();
  const addRouteHref = profile
    ? "/templates/create"
    : `/sign-in?redirect_url=${encodeURIComponent("/templates/create")}`;
  const year = new Date().getFullYear();

  return (
    <footer className="footer-shell on-dark mt-auto hidden bg-[#103122] text-cream lg:block dark:bg-[#011509]">
      <FooterLandscape />

      <div className="flex items-center justify-center gap-2 border-t border-cream/10 bg-[#103122] px-4 py-2 text-[0.62rem] font-medium text-cream/70 dark:bg-[#011509] sm:hidden">
        <ArrowRight className="size-3.5 text-lime" aria-hidden />
        Swipe to see all 25 provinces
      </div>

      <div className="mx-auto w-full max-w-[1440px] px-5 pb-28 pt-10 sm:px-8 sm:pb-24 sm:pt-12 lg:pt-14">
        <div className="grid gap-10 lg:grid-cols-[1.35fr_1fr] lg:gap-16">
          <div className="max-w-xl">
            <Wordmark tone="light" height={42} />
            <p className="mt-5 max-w-md text-sm leading-6 text-cream/80">
              {settings.description}
            </p>
            <p className="mt-5 font-khmer text-base text-lime">រីករាយក្នុងការធ្វើដំណើរកំសាន្ត</p>
            <p className="mt-1 text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-cream/75">
              {settings.tagline}
            </p>
          </div>

          <nav aria-label="Footer" className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            <div>
              <p className="text-[0.65rem] font-bold uppercase tracking-[0.16em] text-lime">
                Discover
              </p>
              <ul className="mt-1">
                <FooterLink href="/explore">Destinations</FooterLink>
                <FooterLink href="/templates">Travel templates</FooterLink>
                <FooterLink href="/leaderboard">Community</FooterLink>
              </ul>
            </div>

            <div>
              <p className="text-[0.65rem] font-bold uppercase tracking-[0.16em] text-lime">
                Plan
              </p>
              <ul className="mt-1">
                <FooterLink href="/my-trips">My trips</FooterLink>
                <FooterLink href="/templates/create">Create a template</FooterLink>
                <FooterLink href="/dashboard">Creator dashboard</FooterLink>
              </ul>
            </div>

            <div>
              <p className="text-[0.65rem] font-bold uppercase tracking-[0.16em] text-lime">
                TosDer
              </p>
              <ul className="mt-1">
                <FooterLink href="/credits">Photo credits</FooterLink>
                {profile ? (
                  <FooterLink href={`/creators/${profile.id}`}>Your profile</FooterLink>
                ) : (
                  <FooterLink href="/sign-in">Sign in</FooterLink>
                )}
                {settings.contactEmail && (
                  <li>
                    <a
                      href={`mailto:${settings.contactEmail}`}
                      className="inline-flex min-h-11 items-center rounded-sm text-sm text-cream/75 transition-colors duration-200 hover:text-lime"
                    >
                      Contact
                    </a>
                  </li>
                )}
              </ul>
            </div>
          </nav>
        </div>

        <div className="mt-10 flex flex-col gap-6 border-t border-cream/15 pt-7 lg:mt-12 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="max-w-xl text-[0.7rem] leading-5 text-cream/70">
              Seeded engagement and creator stats are demonstration data. Routes,
              budgets, and photos are shared for planning, not booking.
            </p>
            <p className="mt-3 text-[0.7rem] text-cream/70">
              © {year} {settings.siteName}. Built for travelers in Cambodia.
            </p>
          </div>

          <Link
            href={addRouteHref}
            className="group inline-flex w-fit items-center gap-3 rounded-full border border-cream/25 py-1.5 pl-4 pr-1.5 text-sm font-semibold text-cream transition-colors duration-200 hover:border-lime/70 hover:text-lime"
          >
            Add your route
            <span className="flex size-9 items-center justify-center rounded-full bg-lime text-forest transition-transform duration-200 group-hover:rotate-45">
              <ArrowUpRight className="size-4" aria-hidden />
            </span>
          </Link>
        </div>
      </div>
    </footer>
  );
}
