import {
  and,
  asc,
  count,
  desc,
  eq,
  ilike,
  inArray,
  lte,
  ne,
  or,
  sql,
  type SQL,
} from "drizzle-orm";
import { db } from "@/db";
import {
  destinations,
  profiles,
  templateActivities,
  templateDays,
  templateLikes,
  templateSaves,
  templateUsageEvents,
  templates,
  templateViews,
  trips,
  type Destination,
  type Profile,
  type Template,
} from "@/db/schema";
import type {
  ActivityStatus,
  ActivityType,
  ItinerarySnapshot,
  TravelCategory as TravelCategoryType,
} from "@/lib/types";
import { normalizeActivityStatus } from "@/lib/types";
import { rankingMonth } from "@/lib/utils";

export type TemplateCardData = {
  id: string;
  slug: string;
  title: string;
  description: string;
  province: string;
  category: TravelCategoryType;
  coverImageUrl: string;
  estimatedBudget: number;
  durationDays: number;
  creatorId: string;
  creatorName: string;
  creatorAvatarUrl: string | null;
  likeCount: number;
  saveCount: number;
  viewCount: number;
  usageCount: number;
  createdAt: Date;
  liked: boolean;
  saved: boolean;
};

export type TemplateFilters = {
  search?: string;
  province?: string;
  category?: TravelCategoryType;
  maxDays?: number;
  maxBudget?: number;
  sort?: "trending" | "most-used" | "most-liked" | "latest";
  creatorId?: string;
  excludeId?: string;
  templateIds?: string[];
  limit?: number;
};

export type TemplateDetailData = TemplateCardData & {
  publishedAt: Date | null;
  days: Array<{
    id: string;
    dayNumber: number;
    title: string;
    description: string | null;
    activities: Array<{
      id: string;
      title: string;
      activityType: ActivityType;
      startTime: string;
      endTime: string;
      location: string;
      destinationId: string | null;
      destinationName: string | null;
      destinationSlug: string | null;
      destinationCode: string | null;
      destinationLatitude: number | null;
      destinationLongitude: number | null;
      destinationCoverImageUrl: string | null;
      description: string;
      timeLabel: string;
      mapUrl: string;
      coverImageUrl: string;
      galleryUrls: string[];
      estimatedCost: number;
      sortOrder: number;
    }>;
  }>;
};

export type DestinationWithCount = Destination & { templateCount: number };

const likeCountSql = sql<number>`(
  select count(*)::int from ${templateLikes}
  where ${templateLikes.templateId} = ${templates.id}
)`;

const saveCountSql = sql<number>`(
  select count(*)::int from ${templateSaves}
  where ${templateSaves.templateId} = ${templates.id}
)`;

const viewCountSql = sql<number>`(
  select count(*)::int from ${templateViews}
  where ${templateViews.templateId} = ${templates.id}
)`;

const usageCountSql = sql<number>`(
  select count(*)::int from ${templateUsageEvents}
  where ${templateUsageEvents.templateId} = ${templates.id}
  and ${templateUsageEvents.isValid} = true
)`;

const cardSelection = {
  id: templates.id,
  slug: templates.slug,
  title: templates.title,
  description: templates.description,
  province: templates.province,
  category: templates.category,
  coverImageUrl: templates.coverImageUrl,
  estimatedBudget: templates.estimatedBudget,
  durationDays: templates.durationDays,
  creatorId: templates.creatorId,
  creatorName: profiles.displayName,
  creatorAvatarUrl: profiles.avatarUrl,
  likeCount: likeCountSql,
  saveCount: saveCountSql,
  viewCount: viewCountSql,
  usageCount: usageCountSql,
  createdAt: templates.createdAt,
};

function normalizeCard(
  row: Omit<TemplateCardData, "estimatedBudget" | "liked" | "saved"> & {
    estimatedBudget: string | number;
  },
): TemplateCardData {
  return {
    ...row,
    estimatedBudget: Number(row.estimatedBudget),
    liked: false,
    saved: false,
  };
}

async function attachViewerState(
  rows: TemplateCardData[],
  viewerId?: string | null,
): Promise<TemplateCardData[]> {
  if (!viewerId || rows.length === 0) return rows;
  const ids = rows.map((row) => row.id);
  const [likedRows, savedRows] = await Promise.all([
    db
      .select({ templateId: templateLikes.templateId })
      .from(templateLikes)
      .where(
        and(eq(templateLikes.userId, viewerId), inArray(templateLikes.templateId, ids)),
      ),
    db
      .select({ templateId: templateSaves.templateId })
      .from(templateSaves)
      .where(
        and(eq(templateSaves.userId, viewerId), inArray(templateSaves.templateId, ids)),
      ),
  ]);
  const liked = new Set(likedRows.map((row) => row.templateId));
  const saved = new Set(savedRows.map((row) => row.templateId));
  return rows.map((row) => ({
    ...row,
    liked: liked.has(row.id),
    saved: saved.has(row.id),
  }));
}

export async function getPublishedTemplates(
  filters: TemplateFilters = {},
  viewerId?: string | null,
): Promise<TemplateCardData[]> {
  const conditions: SQL[] = [eq(templates.status, "published")];

  if (filters.search?.trim()) {
    const term = `%${filters.search.trim()}%`;
    conditions.push(
      or(
        ilike(templates.title, term),
        ilike(templates.description, term),
        ilike(templates.province, term),
        ilike(profiles.displayName, term),
      )!,
    );
  }
  if (filters.province) {
    conditions.push(eq(templates.province, filters.province));
  }
  if (filters.category) {
    conditions.push(eq(templates.category, filters.category));
  }
  if (filters.maxDays) {
    conditions.push(lte(templates.durationDays, filters.maxDays));
  }
  if (filters.maxBudget) {
    conditions.push(lte(templates.estimatedBudget, String(filters.maxBudget)));
  }
  if (filters.creatorId) {
    conditions.push(eq(templates.creatorId, filters.creatorId));
  }
  if (filters.excludeId) {
    conditions.push(ne(templates.id, filters.excludeId));
  }
  if (filters.templateIds) {
    if (filters.templateIds.length === 0) return [];
    conditions.push(inArray(templates.id, filters.templateIds));
  }

  const orderBy =
    filters.sort === "most-used"
      ? [desc(usageCountSql), desc(likeCountSql), desc(templates.createdAt)]
      : filters.sort === "most-liked"
        ? [desc(likeCountSql), desc(usageCountSql), desc(templates.createdAt)]
        : filters.sort === "latest"
          ? [desc(templates.createdAt)]
          : [desc(usageCountSql), desc(likeCountSql), desc(templates.createdAt)];

  const rows = await db
    .select(cardSelection)
    .from(templates)
    .innerJoin(profiles, eq(profiles.id, templates.creatorId))
    .where(and(...conditions))
    .orderBy(...orderBy)
    .limit(filters.limit ?? 24);

  return attachViewerState(rows.map(normalizeCard), viewerId);
}

export async function getTemplateBySlug(
  slug: string,
  viewerId?: string | null,
): Promise<TemplateDetailData | null> {
  const [row] = await db
    .select(cardSelection)
    .from(templates)
    .innerJoin(profiles, eq(profiles.id, templates.creatorId))
    .where(and(eq(templates.slug, slug), eq(templates.status, "published")))
    .limit(1);

  if (!row) return null;

  const card = normalizeCard(row);
  const [days, likedRows, savedRows] = await Promise.all([
    db
      .select()
      .from(templateDays)
      .where(eq(templateDays.templateId, card.id))
      .orderBy(asc(templateDays.dayNumber)),
    db
      .select({ id: templateLikes.id })
      .from(templateLikes)
      .where(
        and(
          eq(templateLikes.templateId, card.id),
          viewerId ? eq(templateLikes.userId, viewerId) : sql`false`,
        ),
      )
      .limit(1),
    db
      .select({ id: templateSaves.id })
      .from(templateSaves)
      .where(
        and(
          eq(templateSaves.templateId, card.id),
          viewerId ? eq(templateSaves.userId, viewerId) : sql`false`,
        ),
      )
      .limit(1),
  ]);

  const dayIds = days.map((day) => day.id);
  const activityRows = dayIds.length
    ? await db
        .select({
          id: templateActivities.id,
          templateDayId: templateActivities.templateDayId,
          title: templateActivities.title,
          activityType: templateActivities.activityType,
          startTime: templateActivities.startTime,
          endTime: templateActivities.endTime,
          location: templateActivities.location,
          destinationId: templateActivities.destinationId,
          destinationName: destinations.name,
          destinationSlug: destinations.slug,
          destinationCode: destinations.code,
          destinationLatitude: destinations.latitude,
          destinationLongitude: destinations.longitude,
          destinationCoverImageUrl: destinations.coverImageUrl,
          description: templateActivities.description,
          timeLabel: templateActivities.timeLabel,
          mapUrl: templateActivities.mapUrl,
          coverImageUrl: templateActivities.coverImageUrl,
          galleryUrls: templateActivities.galleryUrls,
          estimatedCost: templateActivities.estimatedCost,
          sortOrder: templateActivities.sortOrder,
        })
        .from(templateActivities)
        .leftJoin(destinations, eq(destinations.id, templateActivities.destinationId))
        .where(inArray(templateActivities.templateDayId, dayIds))
        .orderBy(asc(templateActivities.sortOrder), asc(templateActivities.startTime))
    : [];

  return {
    ...card,
    liked: likedRows.length > 0,
    saved: savedRows.length > 0,
    publishedAt: null,
    days: days.map((day) => ({
      id: day.id,
      dayNumber: day.dayNumber,
      title: day.title,
      description: day.description,
      activities: activityRows
        .filter((activity) => activity.templateDayId === day.id)
        .map((activity) => ({
          ...activity,
          destinationLatitude:
            activity.destinationLatitude === null
              ? null
              : Number(activity.destinationLatitude),
          destinationLongitude:
            activity.destinationLongitude === null
              ? null
              : Number(activity.destinationLongitude),
          estimatedCost: Number(activity.estimatedCost),
        })),
    })),
  };
}

export type TemplateEditData = {
  id: string;
  slug: string;
  title: string;
  description: string;
  province: string;
  category: TravelCategoryType;
  coverImageUrl: string;
  estimatedBudget: number;
  status: "draft" | "published";
  days: Array<{
    id: string;
    dayNumber: number;
    title: string;
    description: string;
    activities: Array<{
      id: string;
      title: string;
      activityType: ActivityType;
      startTime: string;
      endTime: string;
      location: string;
      destinationId: string | null;
      description: string;
      timeLabel: string;
      mapUrl: string;
      coverImageUrl: string;
      galleryUrls: string[];
      estimatedCost: number;
      sortOrder: number;
    }>;
  }>;
};

export async function getTemplateForEdit(
  slug: string,
  creatorId: string,
): Promise<TemplateEditData | null> {
  const [template] = await db
    .select()
    .from(templates)
    .where(and(eq(templates.slug, slug), eq(templates.creatorId, creatorId)))
    .limit(1);

  if (!template) return null;
  const days = await db
    .select()
    .from(templateDays)
    .where(eq(templateDays.templateId, template.id))
    .orderBy(asc(templateDays.dayNumber));
  const dayIds = days.map((day) => day.id);
  const activityRows = dayIds.length
    ? await db
        .select()
        .from(templateActivities)
        .where(inArray(templateActivities.templateDayId, dayIds))
        .orderBy(asc(templateActivities.sortOrder))
    : [];

  return {
    id: template.id,
    slug: template.slug,
    title: template.title,
    description: template.description,
    province: template.province,
    category: template.category,
    coverImageUrl: template.coverImageUrl,
    estimatedBudget: Number(template.estimatedBudget),
    status: template.status,
    days: days.map((day) => ({
      id: day.id,
      dayNumber: day.dayNumber,
      title: day.title,
      description: day.description ?? "",
      activities: activityRows
        .filter((activity) => activity.templateDayId === day.id)
        .map((activity) => ({
          id: activity.id,
          title: activity.title,
          activityType: activity.activityType,
          startTime: activity.startTime,
          endTime: activity.endTime,
          location: activity.location,
          destinationId: activity.destinationId,
          description: activity.description,
          timeLabel: activity.timeLabel,
          mapUrl: activity.mapUrl,
          coverImageUrl: activity.coverImageUrl,
          galleryUrls: activity.galleryUrls,
          estimatedCost: Number(activity.estimatedCost),
          sortOrder: activity.sortOrder,
        })),
    })),
  };
}

export async function getDestinations(filters: {
  search?: string;
  province?: string;
  category?: TravelCategoryType;
}): Promise<DestinationWithCount[]> {
  const conditions: SQL[] = [eq(destinations.status, "published")];
  if (filters.search?.trim()) {
    const term = `%${filters.search.trim()}%`;
    conditions.push(
      or(
        ilike(destinations.name, term),
        ilike(destinations.province, term),
        ilike(destinations.description, term),
        ilike(destinations.capital, term),
        ilike(destinations.nameKm, term),
        ilike(destinations.region, term),
      )!,
    );
  }
  if (filters.province) conditions.push(eq(destinations.province, filters.province));
  if (filters.category) conditions.push(eq(destinations.category, filters.category));

  const [rows, countRows] = await Promise.all([
    db
      .select()
      .from(destinations)
      .where(conditions.length ? and(...conditions) : undefined)
      .orderBy(asc(destinations.name)),
    db
      .select({
        province: templates.province,
        value: sql<number>`count(*)::int`,
      })
      .from(templates)
      .where(eq(templates.status, "published"))
      .groupBy(templates.province),
  ]);
  const countByProvince = new Map(
    countRows.map((row) => [row.province, row.value]),
  );

  return rows.map((destination) => ({
    ...destination,
    templateCount: countByProvince.get(destination.province) ?? 0,
  }));
}

export type HeroProvince = {
  slug: string;
  name: string;
  nameKm: string | null;
  capital: string | null;
  region: string | null;
  description: string | null;
  coverImageUrl: string | null;
  featured: boolean;
  published: boolean;
  destinationCount: number;
  templateCount: number;
  qualifiedUseCount: number;
};

/** Public province records for the homepage map. Unpublished rows keep their name only. */
export async function getHeroProvinces(): Promise<HeroProvince[]> {
  const [rows, templateRows, destinationRows, useRows] = await Promise.all([
    db
      .select()
      .from(destinations)
      .where(sql`${destinations.code} is not null`)
      .orderBy(asc(destinations.name)),
    db
      .select({
        province: templates.province,
        value: sql<number>`count(*)::int`,
      })
      .from(templates)
      .where(eq(templates.status, "published"))
      .groupBy(templates.province),
    db
      .select({
        province: destinations.province,
        value: sql<number>`count(*)::int`,
      })
      .from(destinations)
      .where(eq(destinations.status, "published"))
      .groupBy(destinations.province),
    db
      .select({
        province: templates.province,
        value: sql<number>`count(*)::int`,
      })
      .from(templateUsageEvents)
      .innerJoin(templates, eq(templates.id, templateUsageEvents.templateId))
      .where(and(eq(templateUsageEvents.isValid, true), eq(templates.status, "published")))
      .groupBy(templates.province),
  ]);

  const templatesByProvince = new Map(templateRows.map((row) => [row.province, row.value]));
  const destinationsByProvince = new Map(destinationRows.map((row) => [row.province, row.value]));
  const usesByProvince = new Map(useRows.map((row) => [row.province, row.value]));

  return rows.map((row) => {
    const published = row.status === "published";
    return {
      slug: row.slug,
      name: row.name,
      nameKm: published ? row.nameKm : null,
      capital: published ? row.capital : null,
      region: published ? row.region : null,
      description: published ? row.description : null,
      coverImageUrl: published ? row.coverImageUrl : null,
      featured: published && row.isFeatured,
      published,
      destinationCount: destinationsByProvince.get(row.province) ?? 0,
      templateCount: templatesByProvince.get(row.province) ?? 0,
      qualifiedUseCount: usesByProvince.get(row.province) ?? 0,
    };
  });
}

export async function getDestinationBySlug(slug: string) {
  const [destination] = await db
    .select()
    .from(destinations)
    .where(and(eq(destinations.slug, slug), eq(destinations.status, "published")))
    .limit(1);
  return destination ?? null;
}

export type CreatorProfileData = {
  profile: Profile;
  templates: TemplateCardData[];
  totalLikes: number;
  totalSaves: number;
  totalUses: number;
};

export async function getCreatorProfile(
  creatorId: string,
  viewerId?: string | null,
): Promise<CreatorProfileData | null> {
  const [profile] = await db
    .select()
    .from(profiles)
    .where(eq(profiles.id, creatorId))
    .limit(1);
  if (!profile) return null;

  const creatorTemplates = await getPublishedTemplates(
    { creatorId, limit: 50, sort: "latest" },
    viewerId,
  );
  const usage = await db
    .select({ uses: sql<number>`count(*)::int` })
    .from(templateUsageEvents)
    .where(
      and(
        eq(templateUsageEvents.creatorId, creatorId),
        eq(templateUsageEvents.isValid, true),
      ),
    );

  return {
    profile,
    templates: creatorTemplates,
    totalLikes: creatorTemplates.reduce((sum, item) => sum + item.likeCount, 0),
    totalSaves: creatorTemplates.reduce((sum, item) => sum + item.saveCount, 0),
    totalUses: usage[0]?.uses ?? 0,
  };
}

export type LeaderboardCreator = {
  profile: Profile;
  uses: number;
  publishedTemplates: number;
  likes: number;
  saves: number;
  rank: number;
};

export async function getLeaderboard(
  scope: "monthly" | "all-time" = "monthly",
  limit = 10,
): Promise<LeaderboardCreator[]> {
  const month = rankingMonth();
  const usageConditions: SQL[] = [
    ne(templateUsageEvents.userId, templateUsageEvents.creatorId),
    eq(templateUsageEvents.isValid, true),
  ];
  if (scope === "monthly") {
    usageConditions.push(eq(templateUsageEvents.rankingMonth, month));
  }

  const usageRows = await db
    .select({
      creatorId: templateUsageEvents.creatorId,
      uses: sql<number>`count(*)::int`,
    })
    .from(templateUsageEvents)
    .where(and(...usageConditions))
    .groupBy(templateUsageEvents.creatorId);

  if (usageRows.length === 0) return [];
  const creatorIds = usageRows.map((row) => row.creatorId);
  const [profileRows, templateRows, likeRows, saveRows] = await Promise.all([
    db.select().from(profiles).where(inArray(profiles.id, creatorIds)),
    db
      .select({ creatorId: templates.creatorId, id: templates.id })
      .from(templates)
      .where(
        and(
          inArray(templates.creatorId, creatorIds),
          eq(templates.status, "published"),
        ),
      ),
    db
      .select({
        creatorId: templates.creatorId,
        count: sql<number>`count(${templateLikes.id})::int`,
      })
      .from(templates)
      .leftJoin(templateLikes, eq(templateLikes.templateId, templates.id))
      .where(
        and(
          inArray(templates.creatorId, creatorIds),
          eq(templates.status, "published"),
        ),
      )
      .groupBy(templates.creatorId),
    db
      .select({
        creatorId: templates.creatorId,
        count: sql<number>`count(${templateSaves.id})::int`,
      })
      .from(templates)
      .leftJoin(templateSaves, eq(templateSaves.templateId, templates.id))
      .where(
        and(
          inArray(templates.creatorId, creatorIds),
          eq(templates.status, "published"),
        ),
      )
      .groupBy(templates.creatorId),
  ]);

  const profileById = new Map(profileRows.map((profile) => [profile.id, profile]));
  const likeByCreator = new Map(likeRows.map((row) => [row.creatorId, row.count]));
  const saveByCreator = new Map(saveRows.map((row) => [row.creatorId, row.count]));
  const templateStats = new Map<
    string,
    { likes: number; saves: number; count: number }
  >();
  for (const row of templateRows) {
    const current = templateStats.get(row.creatorId) ?? {
      likes: likeByCreator.get(row.creatorId) ?? 0,
      saves: saveByCreator.get(row.creatorId) ?? 0,
      count: 0,
    };
    current.count += 1;
    templateStats.set(row.creatorId, current);
  }

  return usageRows
    .map((row) => {
      const profile = profileById.get(row.creatorId);
      const stats = templateStats.get(row.creatorId) ?? {
        likes: 0,
        saves: 0,
        count: 0,
      };
      return profile
        ? {
            profile,
            uses: row.uses,
            publishedTemplates: stats.count,
            likes: stats.likes,
            saves: stats.saves,
            rank: 0,
          }
        : null;
    })
    .filter((row): row is LeaderboardCreator => Boolean(row))
    .sort(
      (a, b) =>
        b.uses - a.uses ||
        b.likes - a.likes ||
        a.profile.id.localeCompare(b.profile.id),
    )
    .slice(0, limit)
    .map((row, index) => ({ ...row, rank: index + 1 }));
}

export async function getCreatorTemplates(
  creatorId: string,
): Promise<
  Array<
    TemplateCardData & {
      status: "draft" | "published";
      updatedAt: Date;
      publishedAt: Date | null;
    }
  >
> {
  const rows = await db
    .select({
      ...cardSelection,
      status: templates.status,
      updatedAt: templates.updatedAt,
      publishedAt: templates.publishedAt,
    })
    .from(templates)
    .innerJoin(profiles, eq(profiles.id, templates.creatorId))
    .where(eq(templates.creatorId, creatorId))
    .orderBy(desc(templates.updatedAt));

  return rows.map((row) => ({
    ...normalizeCard(row),
    status: row.status,
    updatedAt: row.updatedAt,
    publishedAt: row.publishedAt,
  }));
}

export type TripSummary = {
  id: string;
  title: string;
  startDate: string | null;
  createdAt: Date;
  updatedAt: Date;
  dayCount: number;
  sourceTitle: string | null;
  sourceCreatorName: string | null;
  sourceTemplateId: string | null;
  sourceCreatorId: string | null;
  itineraryData: ItinerarySnapshot;
};

export async function getTrips(userId: string): Promise<TripSummary[]> {
  const rows = await db
    .select()
    .from(trips)
    .where(eq(trips.userId, userId))
    .orderBy(desc(trips.updatedAt));

  return rows.map((trip) => ({
    id: trip.id,
    title: trip.title,
    startDate: trip.startDate,
    createdAt: trip.createdAt,
    updatedAt: trip.updatedAt,
    dayCount: trip.itineraryData.days.length,
    sourceTitle: trip.itineraryData.source?.templateTitle ?? null,
    sourceCreatorName: trip.itineraryData.source?.creatorName ?? null,
    sourceTemplateId: trip.sourceTemplateId,
    sourceCreatorId: trip.sourceCreatorId,
    itineraryData: trip.itineraryData,
  }));
}

export async function getTripById(id: string, userId: string) {
  const [trip] = await db
    .select()
    .from(trips)
    .where(and(eq(trips.id, id), eq(trips.userId, userId)))
    .limit(1);
  return trip ?? null;
}

export type TripWorkspaceSource = {
  id: string;
  title: string;
  slug: string;
  description: string;
  province: string;
  coverImageUrl: string;
  status: "draft" | "published";
  estimatedBudget: number;
  durationDays: number;
};

export type TripWorkspaceDestination = {
  id: string;
  name: string;
  province: string;
  category: TravelCategoryType;
  coverImageUrl: string;
  latitude: number | null;
  longitude: number | null;
  code: string | null;
};

export type TripWorkspaceData = {
  id: string;
  title: string;
  startDate: string | null;
  updatedAt: Date;
  itineraryData: ItinerarySnapshot;
  sourceTemplate: TripWorkspaceSource | null;
  /** Published destinations available to link map stops to. */
  destinations: TripWorkspaceDestination[];
};

/**
 * Owner-scoped workspace read: the trip plus the source-template cover/slug
 * and the published destinations used for thumbnails and map coordinates.
 * This never writes to the source template or creates usage events.
 */
export async function getTripWorkspace(
  id: string,
  userId: string,
): Promise<TripWorkspaceData | null> {
  const trip = await getTripById(id, userId);
  if (!trip) return null;

  const [sourceRows, destinationRows] = await Promise.all([
    trip.sourceTemplateId
      ? db
          .select({
            id: templates.id,
            title: templates.title,
            slug: templates.slug,
            description: templates.description,
            province: templates.province,
            coverImageUrl: templates.coverImageUrl,
            status: templates.status,
            estimatedBudget: templates.estimatedBudget,
            durationDays: templates.durationDays,
          })
          .from(templates)
          .where(eq(templates.id, trip.sourceTemplateId))
          .limit(1)
      : Promise.resolve([]),
    db
      .select({
        id: destinations.id,
        name: destinations.name,
        province: destinations.province,
        category: destinations.category,
        coverImageUrl: destinations.coverImageUrl,
        code: destinations.code,
        latitude: destinations.latitude,
        longitude: destinations.longitude,
      })
      .from(destinations)
      .where(eq(destinations.status, "published"))
      .orderBy(asc(destinations.name)),
  ]);

  const source = sourceRows[0];
  const sourcePublished = source?.status === "published";

  return {
    id: trip.id,
    title: trip.title,
    startDate: trip.startDate,
    updatedAt: trip.updatedAt,
    itineraryData: trip.itineraryData,
    sourceTemplate: source
      ? {
          ...source,
          // Do not expose a draft/unpublished template's editorial copy or
          // cover through a personal trip. The trip keeps its own itinerary.
          description: sourcePublished ? source.description : "",
          coverImageUrl: sourcePublished ? source.coverImageUrl : "",
          estimatedBudget: Number(source.estimatedBudget),
        }
      : null,
    destinations: destinationRows.map((destination) => ({
      ...destination,
      latitude:
        destination.latitude === null ? null : Number(destination.latitude),
      longitude:
        destination.longitude === null ? null : Number(destination.longitude),
    })),
  };
}

export type ViewerTripForTemplate = Pick<
  TripSummary,
  "id" | "title" | "itineraryData" | "updatedAt"
>;

export async function getViewerTripForTemplate(
  userId: string,
  templateId: string,
): Promise<ViewerTripForTemplate | null> {
  const [trip] = await db
    .select({
      id: trips.id,
      title: trips.title,
      itineraryData: trips.itineraryData,
      updatedAt: trips.updatedAt,
    })
    .from(trips)
    .where(
      and(eq(trips.userId, userId), eq(trips.sourceTemplateId, templateId)),
    )
    .orderBy(desc(trips.updatedAt))
    .limit(1);
  return trip ?? null;
}

export type TripActivityStatusMap = Map<string, ActivityStatus>;

export function tripActivityStatusFallbackKey(
  dayNumber: number,
  sortOrder: number,
) {
  return `${dayNumber}:${sortOrder}`;
}

/**
 * Builds a lookup for activity statuses in a personal trip snapshot.
 * Activities copied from a template are keyed by `sourceActivityId`; older
 * trips without source ids fall back to `${dayNumber}:${sortOrder}`.
 */
export function buildTripActivityStatusMap(
  itineraryData: ItinerarySnapshot | null | undefined,
): TripActivityStatusMap {
  const map: TripActivityStatusMap = new Map();
  for (const day of itineraryData?.days ?? []) {
    day.activities.forEach((activity, index) => {
      const status = normalizeActivityStatus(activity.status);
      map.set(
        tripActivityStatusFallbackKey(
          day.dayNumber,
          activity.sortOrder ?? index,
        ),
        status,
      );
      if (activity.sourceActivityId) {
        map.set(activity.sourceActivityId, status);
      }
    });
  }
  return map;
}

export function getTemplateActivityStatus(
  map: TripActivityStatusMap | null | undefined,
  activity: {
    id?: string | null;
    sourceActivityId?: string | null;
    dayNumber: number;
    sortOrder: number;
  },
): ActivityStatus {
  if (!map) return "planned";
  if (activity.sourceActivityId) {
    const status = map.get(activity.sourceActivityId);
    if (status) return status;
  }
  if (activity.id) {
    const status = map.get(activity.id);
    if (status) return status;
  }
  return (
    map.get(
      tripActivityStatusFallbackKey(activity.dayNumber, activity.sortOrder),
    ) ?? "planned"
  );
}

export async function getSavedTemplates(
  userId: string,
  viewerId?: string | null,
): Promise<TemplateCardData[]> {
  const savedRows = await db
    .select({ templateId: templateSaves.templateId })
    .from(templateSaves)
    .where(eq(templateSaves.userId, userId))
    .orderBy(desc(templateSaves.createdAt));
  const ids = savedRows.map((row) => row.templateId);
  if (ids.length === 0) return [];
  const rows = await getPublishedTemplates(
    { templateIds: ids, limit: ids.length },
    viewerId ?? userId,
  );
  const order = new Map(ids.map((id, index) => [id, index]));
  return rows.sort((a, b) => (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0));
}

export async function getProvinces(): Promise<string[]> {
  const [destinationRows, templateRows] = await Promise.all([
    db
      .selectDistinct({ province: destinations.province })
      .from(destinations)
      .where(eq(destinations.status, "published")),
    db
      .selectDistinct({ province: templates.province })
      .from(templates)
      .where(eq(templates.status, "published")),
  ]);
  return Array.from(
    new Set([
      ...destinationRows.map((row) => row.province),
      ...templateRows.map((row) => row.province),
    ]),
  ).sort();
}

export async function getPublicStats() {
  const [destinationCount, templateCount, creatorCount] = await Promise.all([
    db
      .select({ value: count() })
      .from(destinations)
      .where(eq(destinations.status, "published")),
    db
      .select({ value: count() })
      .from(templates)
      .where(eq(templates.status, "published")),
    db.select({ value: count() }).from(profiles),
  ]);
  return {
    destinations: destinationCount[0]?.value ?? 0,
    templates: templateCount[0]?.value ?? 0,
    creators: creatorCount[0]?.value ?? 0,
  };
}

export async function getMostUsedTemplates(limit = 5) {
  return getPublishedTemplates({ sort: "most-used", limit });
}

export async function getDashboardStats(userId: string) {
  const creatorTemplates = await getCreatorTemplates(userId);
  const published = creatorTemplates.filter(
    (template) => template.status === "published",
  );
  const monthly = await getLeaderboard("monthly", 50);
  const current = monthly.find((row) => row.profile.id === userId);
  return {
    templates: creatorTemplates,
    publishedCount: published.length,
    draftCount: creatorTemplates.length - published.length,
    views: creatorTemplates.reduce((sum, template) => sum + template.viewCount, 0),
    likes: creatorTemplates.reduce((sum, template) => sum + template.likeCount, 0),
    saves: creatorTemplates.reduce((sum, template) => sum + template.saveCount, 0),
    uses: creatorTemplates.reduce((sum, template) => sum + template.usageCount, 0),
    rank: current?.rank ?? null,
    monthlyUses: current?.uses ?? 0,
  };
}

export async function getPublishedTemplateForCopy(id: string) {
  const [template] = await db
    .select()
    .from(templates)
    .where(and(eq(templates.id, id), eq(templates.status, "published")))
    .limit(1);
  if (!template) return null;

  const days = await db
    .select()
    .from(templateDays)
    .where(eq(templateDays.templateId, template.id))
    .orderBy(asc(templateDays.dayNumber));
  const dayIds = days.map((day) => day.id);
  const activities = dayIds.length
    ? await db
        .select()
        .from(templateActivities)
        .where(inArray(templateActivities.templateDayId, dayIds))
        .orderBy(asc(templateActivities.sortOrder))
    : [];
  const destinationIds = activities
    .map((activity) => activity.destinationId)
    .filter((id): id is string => Boolean(id));
  const destinationRows = destinationIds.length
    ? await db
        .select({ id: destinations.id, name: destinations.name })
        .from(destinations)
        .where(inArray(destinations.id, destinationIds))
    : [];
  const destinationNames = new Map(
    destinationRows.map((destination) => [destination.id, destination.name]),
  );

  const creator = await db
    .select()
    .from(profiles)
    .where(eq(profiles.id, template.creatorId))
    .limit(1);

  const snapshot: ItinerarySnapshot = {
    version: 1,
    days: days.map((day) => ({
      dayNumber: day.dayNumber,
      title: day.title,
      description: day.description ?? "",
      activities: activities
        .filter((activity) => activity.templateDayId === day.id)
        .map((activity, index) => ({
          title: activity.title,
          activityType: activity.activityType,
          startTime: activity.startTime,
          endTime: activity.endTime,
          location: activity.location,
          mapUrl: activity.mapUrl,
          coverImageUrl: activity.coverImageUrl,
          galleryUrls: activity.galleryUrls,
          timeLabel: activity.timeLabel,
          destinationId: activity.destinationId,
          destinationName: activity.destinationId
            ? destinationNames.get(activity.destinationId) ?? null
            : null,
          description: activity.description,
          estimatedCost: Number(activity.estimatedCost),
          sortOrder: activity.sortOrder ?? index,
          status: "planned",
          sourceActivityId: activity.id,
        })),
    })),
    source: {
      templateId: template.id,
      templateTitle: template.title,
      creatorId: template.creatorId,
      creatorName: creator[0]?.displayName ?? "TosDer creator",
    },
  };

  return { template, snapshot };
}

export async function getTemplateForDashboard(id: string, creatorId: string) {
  const [template] = await db
    .select()
    .from(templates)
    .where(and(eq(templates.id, id), eq(templates.creatorId, creatorId)))
    .limit(1);
  return template ?? null;
}

export async function findUsageEvent(
  templateId: string,
  userId: string,
  month: string,
) {
  const [event] = await db
    .select()
    .from(templateUsageEvents)
    .where(
      and(
        eq(templateUsageEvents.templateId, templateId),
        eq(templateUsageEvents.userId, userId),
        eq(templateUsageEvents.rankingMonth, month),
      ),
    )
    .limit(1);
  return event ?? null;
}

export async function getTemplateCreator(templateId: string) {
  const [row] = await db
    .select({ creatorId: templates.creatorId, title: templates.title })
    .from(templates)
    .where(eq(templates.id, templateId))
    .limit(1);
  return row ?? null;
}

export async function getTemplateById(templateId: string) {
  const [template] = await db
    .select()
    .from(templates)
    .where(eq(templates.id, templateId))
    .limit(1);
  return template ?? null;
}

export type { Template, Destination, Profile };
