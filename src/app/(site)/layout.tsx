import type { ReactNode } from "react";
import { SiteNavbar } from "@/components/layout/navbar";
import { SiteFooter } from "@/components/layout/footer";
import { getSiteSettings } from "@/lib/settings";
import { getOptionalProfile } from "@/lib/auth";
import { isSuperAdmin } from "@/lib/permissions";
import { Wordmark } from "@/components/brand/tosder-mark";
import Link from "next/link";
import { getSavedTemplateCount, getTripCount } from "@/lib/saved-templates";

export default async function SiteLayout({ children }: { children: ReactNode }) {
  const [settings, profile] = await Promise.all([
    getSiteSettings(),
    getOptionalProfile(),
  ]);

  if (settings.maintenanceMode && !isSuperAdmin(profile)) {
    return (
      <div className="site-shell flex min-h-dvh flex-col items-center justify-center bg-mist px-5 text-center">
        <Wordmark />
        <p className="mt-8 text-xs font-semibold uppercase tracking-[0.16em] text-travel-deep">
          Scheduled pause
        </p>
        <h1 className="mt-3 max-w-xl text-4xl font-bold leading-[1.02] tracking-[-0.05em] text-navy">
          TosDer is taking a short maintenance break.
        </h1>
        <p className="mt-4 max-w-md text-sm leading-6 text-slate">
          Routes are safe. The team is making a small update and the atlas will be
          back shortly.
        </p>
        <Link
          href="/admin/sign-in"
          className="mt-7 text-sm font-semibold text-travel-deep hover:text-navy"
        >
          Administrator sign in
        </Link>
      </div>
    );
  }

  const [savedCount, tripCount] = profile?.status === "active"
    ? await Promise.all([getSavedTemplateCount(profile.id), getTripCount(profile.id)])
    : [0, 0];

  return (
    <div className="site-shell flex min-h-dvh flex-col">
      <a
        href="#main"
        className="sr-only z-50 rounded-full bg-forest px-4 py-2 text-sm text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <SiteNavbar key={profile?.id ?? "guest"} signedIn={Boolean(profile)} initialSavedCount={savedCount} initialTripCount={tripCount} />
      <main id="main" className="flex-1">
        {children}
      </main>
      <SiteFooter settings={settings} />
      <div aria-hidden className="h-[calc(4rem+env(safe-area-inset-bottom))] shrink-0 lg:hidden" />
    </div>
  );
}
