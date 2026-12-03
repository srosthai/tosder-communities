import {
  and,
  asc,
  count,
  desc,
  eq,
  ilike,
  inArray,
  or,
  sql,
  type SQL,
} from "drizzle-orm";
import { db } from "@/db";
import {
  adminActivityLogs,
  destinations,
  profiles,
  templateLikes,
  templateSaves,
  templateUsageEvents,
  templates,
  templateViews,
  trips,
} from "@/db/schema";
import {
  getLeaderboard,
  getMostUsedTemplates,
  getPublishedTemplates,
} from "@/db/queries";

const PAGE_SIZE = 20;

export type AdminPagination = {
  page: number;
  pageSize: number;
  total: number;
  pageCount: number;
};

export async function getAdminOverview() {
  const [
    profileStats,
    destinationStats,
    templateStats,
    tripStats,
    likeStats,
    usageStats,
    recentUsers,
    recentTemplates,
    mostUsed,
    topCreators,
    recentActivity,
  ] = await Promise.all([
    db
      .select({
        total: sql<number>`count(*)::int`,
        active: sql<number>`count(*) filter (where ${profiles.status} = 'active')::int`,
        suspended: sql<number>`count(*) filter (where ${profiles.status} = 'suspended')::int`,
        superAdmins: sql<number>`count(*) filter (where ${profiles.role} = 'super_admin')::int`,
      })
      .from(profiles),
    db
      .select({
        total: sql<number>`count(*)::int`,
        published: sql<number>`count(*) filter (where ${destinations.status} = 'published')::int`,
      })
      .from(destinations),
    db
      .select({
        published: sql<number>`count(*) filter (where ${templates.status} = 'published')::int`,
        drafts: sql<number>`count(*) filter (where ${templates.status} = 'draft')::int`,
      })
      .from(templates),
    db.select({ total: count() }).from(trips),
    db.select({ total: count() }).from(templateLikes),
    db
      .select({ total: count() })
      .from(templateUsageEvents)
      .where(eq(templateUsageEvents.isValid, true)),
    db
      .select()
      .from(profiles)
      .orderBy(desc(profiles.createdAt))
      .limit(5),
    getPublishedTemplates({ sort: "latest", limit: 5 }),
    getMostUsedTemplates(5),
    getLeaderboard("monthly", 5),
    db
      .select()
      .from(adminActivityLogs)
      .orderBy(desc(adminActivityLogs.createdAt))
      .limit(6),
  ]);

  return {
    users: profileStats[0] ?? {
      total: 0,
      active: 0,
      suspended: 0,
      superAdmins: 0,
    },
    destinations: destinationStats[0] ?? { total: 0, published: 0 },
    templates: templateStats[0] ?? { published: 0, drafts: 0 },
    trips: tripStats[0]?.total ?? 0,
    likes: likeStats[0]?.total ?? 0,
    uses: usageStats[0]?.total ?? 0,
    recentUsers,
    recentTemplates,
    mostUsed,
    topCreators,
    recentActivity,
  };
}

export async function getAdminUsers({
  q,
  role,
  status,
  page = 1,
}: {
  q?: string;
  role?: string;
  status?: string;
  page?: number;
}) {
  const conditions: SQL[] = [];
  if (q?.trim()) {
    const term = `%${q.trim()}%`;
    conditions.push(
      or(ilike(profiles.displayName, term), ilike(profiles.email, term))!,
    );
  }
  if (role === "member" || role === "super_admin") {
    conditions.push(eq(profiles.role, role));
  }
  if (status === "active" || status === "suspended") {
    conditions.push(eq(profiles.status, status));
  }
  const where = conditions.length ? and(...conditions) : undefined;
  const safePage = Math.max(1, page);

  const [totalRow, rows] = await Promise.all([
    db.select({ value: count() }).from(profiles).where(where),
    db
      .select({
        profile: profiles,
        publishedTemplates: sql<number>`(
          select count(*)::int from ${templates}
          where ${templates.creatorId} = "profiles"."id"
          and ${templates.status} = 'published'
        )`,
        tripCount: sql<number>`(
          select count(*)::int from ${trips}
          where ${trips.userId} = "profiles"."id"
        )`,
      })
      .from(profiles)
      .where(where)
      .orderBy(desc(profiles.createdAt))
      .limit(PAGE_SIZE)
      .offset((safePage - 1) * PAGE_SIZE),
  ]);

  const total = totalRow[0]?.value ?? 0;
  return {
    rows: rows.map((row) => ({
      ...row.profile,
      publishedTemplates: row.publishedTemplates,
      tripCount: row.tripCount,
    })),
    pagination: {
      page: safePage,
      pageSize: PAGE_SIZE,
      total,
      pageCount: Math.max(1, Math.ceil(total / PAGE_SIZE)),
    } satisfies AdminPagination,
  };
}

export async function getAdminUserDetail(userId: string) {
  const [profile] = await db
    .select()
    .from(profiles)
    .where(eq(profiles.id, userId))
    .limit(1);
  if (!profile) return null;

  const [creatorTemplates, tripRow, usageRow] = await Promise.all([
    db
      .select({
        id: templates.id,
        title: templates.title,
        slug: templates.slug,
        status: templates.status,
        coverImageUrl: templates.coverImageUrl,
        province: templates.province,
        durationDays: templates.durationDays,
        createdAt: templates.createdAt,
        views: sql<number>`(select count(*)::int from ${templateViews} where ${templateViews.templateId} = ${templates.id})`,
        likes: sql<number>`(select count(*)::int from ${templateLikes} where ${templateLikes.templateId} = ${templates.id})`,
        saves: sql<number>`(select count(*)::int from ${templateSaves} where ${templateSaves.templateId} = ${templates.id})`,
        uses: sql<number>`(select count(*)::int from ${templateUsageEvents} where ${templateUsageEvents.templateId} = ${templates.id} and ${templateUsageEvents.isValid} = true)`,
      })
      .from(templates)
      .where(eq(templates.creatorId, userId))
      .orderBy(desc(templates.createdAt)),
    db.select({ value: count() }).from(trips).where(eq(trips.userId, userId)),
    db
      .select({ value: count() })
      .from(templateUsageEvents)
      .where(
        and(
          eq(templateUsageEvents.creatorId, userId),
          eq(templateUsageEvents.isValid, true),
        ),
      ),
  ]);

  return {
    profile,
    templates: creatorTemplates,
    trips: tripRow[0]?.value ?? 0,
    totalViews: creatorTemplates.reduce((sum, row) => sum + row.views, 0),
    totalLikes: creatorTemplates.reduce((sum, row) => sum + row.likes, 0),
    totalUses: usageRow[0]?.value ?? 0,
  };
}

export async function getAdminDestinations({
  q,
  status,
  page = 1,
}: {
  q?: string;
  status?: string;
  page?: number;
}) {
  const conditions: SQL[] = [];
  if (q?.trim()) {
    const term = `%${q.trim()}%`;
    conditions.push(
      or(
        ilike(destinations.name, term),
        ilike(destinations.province, term),
        ilike(destinations.category, term),
        ilike(destinations.capital, term),
        ilike(destinations.nameKm, term),
        ilike(destinations.region, term),
        ilike(destinations.code, term),
      )!,
    );
  }
  if (
    status === "draft" ||
    status === "published" ||
    status === "archived"
  ) {
    conditions.push(eq(destinations.status, status));
  }
  const where = conditions.length ? and(...conditions) : undefined;
  const safePage = Math.max(1, page);

  const [totalRow, rows, countRows] = await Promise.all([
    db.select({ value: count() }).from(destinations).where(where),
    db
      .select()
      .from(destinations)
      .where(where)
      .orderBy(asc(destinations.name))
      .limit(25)
      .offset((safePage - 1) * 25),
    db
      .select({ province: templates.province, value: sql<number>`count(*)::int` })
      .from(templates)
      .where(eq(templates.status, "published"))
      .groupBy(templates.province),
  ]);
  const countByProvince = new Map(
    countRows.map((row) => [row.province, row.value]),
  );
  const total = totalRow[0]?.value ?? 0;

  return {
    rows: rows.map((row) => ({
      ...row,
      templateCount: countByProvince.get(row.province) ?? 0,
    })),
    pagination: {
      page: safePage,
      pageSize: 25,
      total,
      pageCount: Math.max(1, Math.ceil(total / 25)),
    } satisfies AdminPagination,
  };
}

export async function getAdminDestinationById(id: string) {
  const [destination] = await db
    .select()
    .from(destinations)
    .where(eq(destinations.id, id))
    .limit(1);
  return destination ?? null;
}

export async function getAdminTemplates({
  q,
  status,
  province,
  category,
  page = 1,
}: {
  q?: string;
  status?: string;
  province?: string;
  category?: string;
  page?: number;
}) {
  const conditions: SQL[] = [];
  if (q?.trim()) {
    const term = `%${q.trim()}%`;
    conditions.push(
      or(ilike(templates.title, term), ilike(profiles.displayName, term))!,
    );
  }
  if (status === "draft" || status === "published") {
    conditions.push(eq(templates.status, status));
  }
  if (province) conditions.push(eq(templates.province, province));
  if (category) {
    conditions.push(
      eq(
        templates.category,
        category as typeof templates.category.enumValues[number],
      ),
    );
  }
  const where = conditions.length ? and(...conditions) : undefined;
  const safePage = Math.max(1, page);

  const [totalRow, rows, provinces] = await Promise.all([
    db
      .select({ value: count() })
      .from(templates)
      .innerJoin(profiles, eq(profiles.id, templates.creatorId))
      .where(where),
    db
      .select({
        template: templates,
        creator: {
          id: profiles.id,
          name: profiles.displayName,
          avatarUrl: profiles.avatarUrl,
        },
        views: sql<number>`(select count(*)::int from ${templateViews} where ${templateViews.templateId} = ${templates.id})`,
        likes: sql<number>`(select count(*)::int from ${templateLikes} where ${templateLikes.templateId} = ${templates.id})`,
        saves: sql<number>`(select count(*)::int from ${templateSaves} where ${templateSaves.templateId} = ${templates.id})`,
        uses: sql<number>`(select count(*)::int from ${templateUsageEvents} where ${templateUsageEvents.templateId} = ${templates.id} and ${templateUsageEvents.isValid} = true)`,
      })
      .from(templates)
      .innerJoin(profiles, eq(profiles.id, templates.creatorId))
      .where(where)
      .orderBy(desc(templates.updatedAt))
      .limit(PAGE_SIZE)
      .offset((safePage - 1) * PAGE_SIZE),
    db
      .selectDistinct({ province: templates.province })
      .from(templates)
      .orderBy(asc(templates.province)),
  ]);
  const total = totalRow[0]?.value ?? 0;

  return {
    rows,
    provinces: provinces.map((row) => row.province),
    pagination: {
      page: safePage,
      pageSize: PAGE_SIZE,
      total,
      pageCount: Math.max(1, Math.ceil(total / PAGE_SIZE)),
    } satisfies AdminPagination,
  };
}

export async function getAdminTemplateById(id: string) {
  const [row] = await db
    .select({
      template: templates,
      creatorName: profiles.displayName,
      creatorEmail: profiles.email,
    })
    .from(templates)
    .innerJoin(profiles, eq(profiles.id, templates.creatorId))
    .where(eq(templates.id, id))
    .limit(1);
  return row ?? null;
}

export async function getAdminActivityLogs({
  q,
  action,
  page = 1,
}: {
  q?: string;
  action?: string;
  page?: number;
}) {
  const conditions: SQL[] = [];
  if (q?.trim()) {
    const term = `%${q.trim()}%`;
    conditions.push(
      or(
        ilike(adminActivityLogs.description, term),
        ilike(adminActivityLogs.adminName, term),
      )!,
    );
  }
  if (action) conditions.push(eq(adminActivityLogs.action, action));
  const where = conditions.length ? and(...conditions) : undefined;
  const safePage = Math.max(1, page);
  const [totalRow, rows, actions] = await Promise.all([
    db.select({ value: count() }).from(adminActivityLogs).where(where),
    db
      .select()
      .from(adminActivityLogs)
      .where(where)
      .orderBy(desc(adminActivityLogs.createdAt))
      .limit(PAGE_SIZE)
      .offset((safePage - 1) * PAGE_SIZE),
    db
      .selectDistinct({ action: adminActivityLogs.action })
      .from(adminActivityLogs)
      .orderBy(asc(adminActivityLogs.action)),
  ]);
  const total = totalRow[0]?.value ?? 0;
  return {
    rows,
    actions: actions.map((row) => row.action),
    pagination: {
      page: safePage,
      pageSize: PAGE_SIZE,
      total,
      pageCount: Math.max(1, Math.ceil(total / PAGE_SIZE)),
    } satisfies AdminPagination,
  };
}

export async function canRemoveSuperAdmin(targetId: string) {
  const [row] = await db
    .select({
      activeSuperAdmins: sql<number>`count(*) filter (where ${profiles.role} = 'super_admin' and ${profiles.status} = 'active')::int`,
    })
    .from(profiles);
  const targetIsActiveAdmin = await db
    .select({ id: profiles.id })
    .from(profiles)
    .where(
      and(
        eq(profiles.id, targetId),
        eq(profiles.role, "super_admin"),
        eq(profiles.status, "active"),
      ),
    )
    .limit(1);
  return (
    !targetIsActiveAdmin[0] || (row?.activeSuperAdmins ?? 0) > 1
  );
}

export async function getProfilesByIds(ids: string[]) {
  if (ids.length === 0) return [];
  return db.select().from(profiles).where(inArray(profiles.id, ids));
}
