import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldX } from "lucide-react";
import { TosderMark } from "@/components/brand/tosder-mark";
import { SignOutButton } from "@/components/admin/sign-out-button";
import { getOptionalProfile } from "@/lib/auth";
import { isSuperAdmin } from "@/lib/permissions";

export const metadata: Metadata = {
  title: "Access denied",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminAccessDeniedPage() {
  const profile = await getOptionalProfile();
  if (!profile) redirect("/admin/sign-in");
  if (isSuperAdmin(profile)) redirect("/admin");

  return (
    <div className="admin-theme flex min-h-dvh flex-col items-center justify-center bg-background px-5 py-12 text-center">
      <TosderMark className="size-11" />
      <span className="mt-6 flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
        <ShieldX className="size-5" />
      </span>
      <h1 className="mt-4 text-3xl font-bold tracking-[-0.04em]">Access denied.</h1>
      <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
        You are signed in as <span className="font-medium text-foreground">{profile.email ?? profile.displayName}</span>,
        but this account does not have active SuperAdmin access.
      </p>
      {profile.status === "suspended" && (
        <p className="mt-2 text-xs font-medium text-destructive">
          This account is suspended.
        </p>
      )}
      <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
        <SignOutButton />
        <Link
          href="/"
          className="inline-flex h-9 items-center rounded-lg bg-primary px-3 text-sm font-semibold text-primary-foreground"
        >
          Return to TosDer
        </Link>
      </div>
    </div>
  );
}
