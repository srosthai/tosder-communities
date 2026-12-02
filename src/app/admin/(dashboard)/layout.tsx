import type { Metadata } from "next";
import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/admin-shell";
import { getOptionalProfile } from "@/lib/auth";
import { isSuperAdmin } from "@/lib/permissions";

export const metadata: Metadata = {
  title: "TosDer SuperAdmin",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const profile = await getOptionalProfile();
  if (!profile) redirect("/admin/sign-in");
  if (!isSuperAdmin(profile)) redirect("/admin/access-denied");

  return <AdminShell profile={profile}>{children}</AdminShell>;
}
