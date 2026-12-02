import "server-only";
import { redirect } from "next/navigation";
import { getOptionalProfile, requireProfile } from "@/lib/auth";
import type { Profile } from "@/db/schema";

export function isSuperAdmin(profile: Profile | null): boolean {
  return profile?.role === "super_admin" && profile.status === "active";
}

export async function requireAuth(): Promise<Profile> {
  return requireProfile();
}

export async function requireSuperAdmin(): Promise<Profile> {
  const profile = await getOptionalProfile();
  if (!profile) redirect("/admin/sign-in");
  if (!isSuperAdmin(profile)) redirect("/admin/access-denied");
  return profile;
}

export async function getSuperAdminApiProfile(): Promise<Profile | null> {
  const profile = await getOptionalProfile();
  if (!isSuperAdmin(profile)) return null;
  return profile;
}
