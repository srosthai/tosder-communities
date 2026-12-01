import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { getOptionalProfile } from "@/lib/auth";
import { SignOutButton } from "@/components/admin/sign-out-button";

export const metadata: Metadata = {
  title: "Account suspended",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function SuspendedPage() {
  const profile = await getOptionalProfile();
  if (!profile) redirect("/sign-in");
  if (profile.status !== "suspended") redirect("/");

  return (
    <div className="mx-auto flex min-h-[65vh] w-full max-w-xl flex-col items-center justify-center px-5 py-16 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
        <ShieldAlert className="size-5" />
      </span>
      <h1 className="mt-4 text-3xl font-bold tracking-[-0.04em] text-navy">Account suspended</h1>
      <p className="mt-2 text-sm leading-6 text-slate">
        {profile.suspensionReason || "This account cannot publish or interact with the community right now."}
      </p>
      <p className="mt-1 text-xs text-slate">
        You can still browse public routes. Contact TosDer if you believe this is a mistake.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
        <SignOutButton />
        <Link
          href="/templates"
          className="inline-flex h-9 items-center rounded-lg bg-primary px-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
        >
          Browse templates
        </Link>
      </div>
    </div>
  );
}
