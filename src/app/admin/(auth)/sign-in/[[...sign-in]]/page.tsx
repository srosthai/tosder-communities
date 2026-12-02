import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { TosderMark } from "@/components/brand/tosder-mark";
import { ThemedSignIn } from "@/components/auth/themed-auth";
import { ThemeSwitcher } from "@/components/theme/theme-switcher";
import { getOptionalProfile } from "@/lib/auth";
import { isSuperAdmin } from "@/lib/permissions";

export const metadata: Metadata = {
  title: "SuperAdmin sign in",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminSignInPage() {
  const profile = await getOptionalProfile();
  if (profile && isSuperAdmin(profile)) redirect("/admin");
  if (profile) redirect("/admin/access-denied");

  return (
    <div className="admin-theme min-h-dvh bg-background text-foreground">
      <style>{`
        .cl-socialButtons, .cl-socialButtonsRoot, .cl-dividerRow, .cl-footerItem { display: none !important; }
        .clerk-embedded .cl-cardBox,
        .clerk-embedded .cl-card,
        .clerk-embedded .cl-footer { background: transparent !important; }
        .clerk-embedded .cl-cardBox { border: 0 !important; box-shadow: none !important; }
        .clerk-embedded .cl-formFieldInput { border-radius: 0.6rem !important; }
        .clerk-embedded .cl-formButtonPrimary { border-radius: 0.6rem !important; }
      `}</style>
      <div className="mx-auto flex min-h-dvh w-full max-w-[1100px] flex-col px-5 py-6">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <TosderMark className="size-9" />
            <span className="text-lg font-bold tracking-[-0.04em]">TosDer</span>
          </Link>
          <div className="flex items-center gap-2">
            <Link href="/" className="text-xs font-medium text-muted-foreground hover:text-foreground">
              Back to public site
            </Link>
            <ThemeSwitcher />
          </div>
        </div>

        <div className="flex flex-1 items-center justify-center py-10">
          <div className="grid w-full max-w-[880px] overflow-hidden rounded-2xl border border-border bg-card shadow-sm md:grid-cols-[0.85fr_1fr]">
            <div className="hidden flex-col justify-between bg-[#0f172a] p-8 text-white md:flex">
              <TosderMark className="size-10" />
              <div>
                <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-primary">
                  Administration
                </p>
                <h1 className="mt-3 text-3xl font-bold leading-[1.04] tracking-[-0.05em]">
                  Keep the atlas useful.
                </h1>
                <p className="mt-3 text-sm leading-6 text-white/60">
                  Manage destinations, moderate routes, and keep the community
                  healthy from one focused workspace.
                </p>
              </div>
              <p className="text-[0.68rem] text-white/35">Authorized staff only.</p>
            </div>
            <div className="flex flex-col justify-center p-5 sm:p-8">
              <div className="mb-5">
                <p className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  SuperAdmin portal
                </p>
                <h2 className="mt-1 text-2xl font-bold tracking-[-0.035em] text-foreground">
                  Sign in to manage TosDer.
                </h2>
                <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
                  Use the Clerk account that has been granted SuperAdmin access.
                </p>
              </div>
              <div className="clerk-embedded">
                <Suspense>
                  <ThemedSignIn admin />
                </Suspense>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
