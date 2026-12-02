import "server-only";
import { and, desc, eq, ne, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  profiles,
  templateLikes,
  templateUsageEvents,
  templates,
} from "@/db/schema";
import { rankingMonth } from "@/lib/utils";

export type ScopedTemplateUsage = {
  id: string;
  slug: string;
  title: string;
  province: string;
  coverImageUrl: string;
  durationDays: number;
  creatorId: string;
  creatorName: string;
  usageCount: number;
  likeCount: number;
};

const scopedLikeCountSql = sql<number>`(
  select count(*)::int from ${templateLikes}
  where ${templateLikes.templateId} = ${templates.id}
)`;

const scopedUsageCountSql = sql<number>`count(${templateUsageEvents.id})::int`;

/**
 * Most-used published templates for a ranking period.
 *
 * Uses the same qualified-use rules as getLeaderboard: the use must be valid,
 * the traveler cannot be the template creator, and monthly views only count
 * the current Asia/Phnom_Penh ranking month. Likes then publication date break
 * ties. Returns an empty list when no template has qualified uses yet.
 */
export async function getMostUsedTemplatesForScope(
  scope: "monthly" | "all-time",
  limit = 4,
): Promise<ScopedTemplateUsage[]> {
  const conditions = [
    eq(templates.status, "published"),
    eq(templateUsageEvents.isValid, true),
    ne(templateUsageEvents.userId, templateUsageEvents.creatorId),
  ];

  if (scope === "monthly") {
    conditions.push(eq(templateUsageEvents.rankingMonth, rankingMonth()));
  }

  const rows = await db
    .select({
      id: templates.id,
      slug: templates.slug,
      title: templates.title,
      province: templates.province,
      coverImageUrl: templates.coverImageUrl,
      durationDays: templates.durationDays,
      creatorId: templates.creatorId,
      creatorName: profiles.displayName,
      usageCount: scopedUsageCountSql,
      likeCount: scopedLikeCountSql,
    })
    .from(templates)
    .innerJoin(profiles, eq(profiles.id, templates.creatorId))
    .innerJoin(
      templateUsageEvents,
      eq(templateUsageEvents.templateId, templates.id),
    )
    .where(and(...conditions))
    .groupBy(templates.id, profiles.id)
    .orderBy(
      desc(scopedUsageCountSql),
      desc(scopedLikeCountSql),
      desc(templates.createdAt),
    )
    .limit(limit);

  return rows.map((row) => ({
    ...row,
    usageCount: Number(row.usageCount),
    likeCount: Number(row.likeCount),
  }));
}
