import "server-only";
import { and, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { templateSaves, templates, trips } from "@/db/schema";

/** Count the published templates shown in the viewer's saved list. */
export async function getSavedTemplateCount(userId: string): Promise<number> {
  const [row] = await db.select({ count: sql<number>`count(*)::int` })
    .from(templateSaves)
    .innerJoin(templates, eq(templateSaves.templateId, templates.id))
    .where(and(eq(templateSaves.userId, userId), eq(templates.status, "published")));
  return row?.count ?? 0;
}

export async function getTripCount(userId: string): Promise<number> {
  const [row] = await db.select({ count: sql<number>`count(*)::int` })
    .from(trips).where(eq(trips.userId, userId));
  return row?.count ?? 0;
}
