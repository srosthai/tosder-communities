import "server-only";
import { auth, currentUser } from "@clerk/nextjs/server";
import { eq } from "drizzle-orm";
import { cache } from "react";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { profiles, type Profile } from "@/db/schema";
import { notifyNewAccount } from "@/lib/telegram";

export const getOptionalProfile = cache(async (): Promise<Profile | null> => {
  const { userId } = await auth();
  if (!userId) return null;

  const existing = await db
    .select()
    .from(profiles)
    .where(eq(profiles.id, userId))
    .limit(1);

  if (existing[0]) return existing[0];

  const clerkUser = await currentUser();
  const displayName =
    clerkUser?.fullName ||
    clerkUser?.username ||
    clerkUser?.primaryEmailAddress?.emailAddress?.split("@")[0] ||
    "TosDer traveler";
  const avatarUrl = clerkUser?.imageUrl ?? null;
  const email = clerkUser?.primaryEmailAddress?.emailAddress ?? null;

  const [created] = await db
    .insert(profiles)
    .values({
      id: userId,
      email,
      displayName,
      avatarUrl,
      bio: "",
      role: "member",
      status: "active",
    })
    .onConflictDoNothing()
    .returning();

  if (created) {
    try {
      await notifyNewAccount(created);
    } catch (error) {
      console.error("Telegram signup notice failed", error);
    }
    return created;
  }

  const [profile] = await db
    .select()
    .from(profiles)
    .where(eq(profiles.id, userId))
    .limit(1);
  return profile ?? null;
});

export const getCurrentProfile = getOptionalProfile;

export async function requireProfile(): Promise<Profile> {
  const profile = await getOptionalProfile();
  if (!profile) redirect("/sign-in");
  if (profile.status === "suspended") redirect("/suspended");
  return profile;
}

export async function getViewerId(): Promise<string | null> {
  const profile = await getOptionalProfile();
  return profile?.id ?? null;
}

export async function requireProfileForApi(): Promise<Profile | null> {
  const profile = await getOptionalProfile();
  if (!profile || profile.status !== "active") return null;
  return profile;
}
