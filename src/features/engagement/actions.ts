"use server";

import { and, eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { getOptionalProfile } from "@/lib/auth";
import {
  templateLikes,
  templateSaves,
  templates,
} from "@/db/schema";

async function getPublishedTemplate(templateId: string) {
  const [template] = await db
    .select({ id: templates.id, slug: templates.slug })
    .from(templates)
    .where(and(eq(templates.id, templateId), eq(templates.status, "published")))
    .limit(1);
  return template ?? null;
}

export async function toggleLikeAction(templateId: string) {
  const profile = await getOptionalProfile();
  if (!profile) redirect("/sign-in");
  if (profile.status !== "active") redirect("/suspended");

  const template = await getPublishedTemplate(templateId);
  if (!template) return { error: "This template is no longer available." };

  const [existing] = await db
    .select({ id: templateLikes.id })
    .from(templateLikes)
    .where(
      and(
        eq(templateLikes.templateId, templateId),
        eq(templateLikes.userId, profile.id),
      ),
    )
    .limit(1);

  if (existing) {
    await db
      .delete(templateLikes)
      .where(
        and(
          eq(templateLikes.templateId, templateId),
          eq(templateLikes.userId, profile.id),
        ),
      );
  } else {
    await db
      .insert(templateLikes)
      .values({ templateId, userId: profile.id })
      .onConflictDoNothing();
  }

  const [{ count }] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(templateLikes)
    .where(eq(templateLikes.templateId, templateId));

  revalidatePath("/");
  revalidatePath("/templates");
  revalidatePath(`/templates/${template.slug}`);
  return { liked: !existing, count };
}

export async function toggleSaveAction(templateId: string) {
  const profile = await getOptionalProfile();
  if (!profile) redirect("/sign-in");
  if (profile.status !== "active") redirect("/suspended");

  const template = await getPublishedTemplate(templateId);
  if (!template) return { error: "This template is no longer available." };

  const [existing] = await db
    .select({ id: templateSaves.id })
    .from(templateSaves)
    .where(
      and(
        eq(templateSaves.templateId, templateId),
        eq(templateSaves.userId, profile.id),
      ),
    )
    .limit(1);

  if (existing) {
    await db
      .delete(templateSaves)
      .where(
        and(
          eq(templateSaves.templateId, templateId),
          eq(templateSaves.userId, profile.id),
        ),
      );
  } else {
    await db
      .insert(templateSaves)
      .values({ templateId, userId: profile.id })
      .onConflictDoNothing();
  }

  const [{ count }] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(templateSaves)
    .where(eq(templateSaves.templateId, templateId));

  revalidatePath("/my-trips");
  revalidatePath("/templates");
  revalidatePath(`/templates/${template.slug}`);
  return { saved: !existing, count };
}
