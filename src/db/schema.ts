import {
  boolean,
  date,
  index,
  integer,
  jsonb,
  numeric,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import type { ItinerarySnapshot } from "@/lib/types";

export const templateStatusEnum = pgEnum("template_status", [
  "draft",
  "published",
]);

export const travelCategoryEnum = pgEnum("travel_category", [
  "Temples",
  "Beaches",
  "Mountains",
  "Nature",
  "Culture",
  "Food",
  "City",
  "Adventure",
]);

export const profileRoleEnum = pgEnum("profile_role", ["member", "super_admin"]);

export const accountStatusEnum = pgEnum("account_status", ["active", "suspended"]);

export const destinationStatusEnum = pgEnum("destination_status", [
  "draft",
  "published",
  "archived",
]);

export const activityTypeEnum = pgEnum("activity_type", [
  "Attraction",
  "Food",
  "Transportation",
  "Accommodation",
  "Shopping",
  "Rest",
  "Adventure",
  "Other",
]);

export const profiles = pgTable(
  "profiles",
  {
    id: text("id").primaryKey(),
    email: text("email"),
    displayName: text("display_name").notNull(),
    avatarUrl: text("avatar_url"),
    bio: text("bio"),
    role: profileRoleEnum("role").notNull().default("member"),
    status: accountStatusEnum("status").notNull().default("active"),
    suspendedAt: timestamp("suspended_at", { withTimezone: true }),
    suspensionReason: text("suspension_reason"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("profiles_role_idx").on(table.role),
    index("profiles_status_idx").on(table.status),
    index("profiles_email_idx").on(table.email),
  ],
);

export const destinations = pgTable(
  "destinations",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    name: text("name").notNull(),
    slug: text("slug").notNull().unique(),
    province: text("province").notNull(),
    description: text("description").notNull(),
    category: travelCategoryEnum("category").notNull(),
    coverImageUrl: text("cover_image_url").notNull(),
    latitude: numeric("latitude", { precision: 9, scale: 6 }),
    longitude: numeric("longitude", { precision: 9, scale: 6 }),
    status: destinationStatusEnum("status").notNull().default("published"),
    isFeatured: boolean("is_featured").notNull().default(false),
    address: text("address"),
    entranceFee: numeric("entrance_fee", { precision: 10, scale: 2 }),
    openingHours: text("opening_hours"),
    travelTips: text("travel_tips"),
    code: text("code").unique(),
    nameKm: text("name_km"),
    capital: text("capital"),
    region: text("region"),
    areaKm2: integer("area_km2"),
    population: integer("population"),
    populationYear: integer("population_year"),
    borders: jsonb("borders").$type<string[]>(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("destinations_province_idx").on(table.province),
    index("destinations_category_idx").on(table.category),
  ],
);

export const templates = pgTable(
  "templates",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    creatorId: text("creator_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    slug: text("slug").notNull().unique(),
    description: text("description").notNull(),
    province: text("province").notNull(),
    category: travelCategoryEnum("category").notNull(),
    coverImageUrl: text("cover_image_url").notNull(),
    estimatedBudget: numeric("estimated_budget", {
      precision: 10,
      scale: 2,
    })
      .notNull()
      .default("0"),
    durationDays: integer("duration_days").notNull().default(1),
    status: templateStatusEnum("status").notNull().default("draft"),
    isFeatured: boolean("is_featured").notNull().default(false),
    moderationReason: text("moderation_reason"),
    moderatedBy: text("moderated_by").references(() => profiles.id, {
      onDelete: "set null",
    }),
    moderatedAt: timestamp("moderated_at", { withTimezone: true }),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("templates_creator_idx").on(table.creatorId),
    index("templates_status_idx").on(table.status),
    index("templates_province_idx").on(table.province),
    index("templates_category_idx").on(table.category),
    index("templates_created_idx").on(table.createdAt),
  ],
);

export const templateDays = pgTable(
  "template_days",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    templateId: uuid("template_id")
      .notNull()
      .references(() => templates.id, { onDelete: "cascade" }),
    dayNumber: integer("day_number").notNull(),
    title: text("title").notNull(),
    description: text("description"),
  },
  (table) => [
    uniqueIndex("template_days_template_day_unique").on(
      table.templateId,
      table.dayNumber,
    ),
  ],
);

export const templateActivities = pgTable(
  "template_activities",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    templateDayId: uuid("template_day_id")
      .notNull()
      .references(() => templateDays.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    activityType: activityTypeEnum("activity_type").notNull(),
    startTime: text("start_time").notNull(),
    endTime: text("end_time").notNull(),
    location: text("location").notNull(),
    destinationId: uuid("destination_id").references(() => destinations.id, {
      onDelete: "set null",
    }),
    description: text("description").notNull(),
    timeLabel: text("time_label").notNull().default(""),
    mapUrl: text("map_url").notNull().default(""),
    coverImageUrl: text("cover_image_url").notNull().default(""),
    galleryUrls: jsonb("gallery_urls").$type<string[]>().notNull().default([]),
    estimatedCost: numeric("estimated_cost", { precision: 10, scale: 2 })
      .notNull()
      .default("0"),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (table) => [
    index("template_activities_day_idx").on(table.templateDayId),
    index("template_activities_destination_idx").on(table.destinationId),
  ],
);

export const templateLikes = pgTable(
  "template_likes",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    templateId: uuid("template_id")
      .notNull()
      .references(() => templates.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    uniqueIndex("template_likes_template_user_unique").on(
      table.templateId,
      table.userId,
    ),
    index("template_likes_user_idx").on(table.userId),
  ],
);

export const templateSaves = pgTable(
  "template_saves",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    templateId: uuid("template_id")
      .notNull()
      .references(() => templates.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    uniqueIndex("template_saves_template_user_unique").on(
      table.templateId,
      table.userId,
    ),
    index("template_saves_user_idx").on(table.userId),
  ],
);

export const templateViews = pgTable(
  "template_views",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    templateId: uuid("template_id")
      .notNull()
      .references(() => templates.id, { onDelete: "cascade" }),
    userId: text("user_id").references(() => profiles.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [index("template_views_template_idx").on(table.templateId)],
);

export const trips = pgTable(
  "trips",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    sourceTemplateId: uuid("source_template_id").references(
      () => templates.id,
      { onDelete: "set null" },
    ),
    sourceCreatorId: text("source_creator_id").references(() => profiles.id, {
      onDelete: "set null",
    }),
    title: text("title").notNull(),
    startDate: date("start_date", { mode: "string" }),
    itineraryData: jsonb("itinerary_data")
      .$type<ItinerarySnapshot>()
      .notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("trips_user_idx").on(table.userId),
    index("trips_source_template_idx").on(table.sourceTemplateId),
  ],
);

export const templateUsageEvents = pgTable(
  "template_usage_events",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    templateId: uuid("template_id")
      .notNull()
      .references(() => templates.id, { onDelete: "cascade" }),
    creatorId: text("creator_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    tripId: uuid("trip_id")
      .notNull()
      .references(() => trips.id, { onDelete: "cascade" })
      .unique(),
    rankingMonth: text("ranking_month").notNull(),
    isValid: boolean("is_valid").notNull().default(true),
    invalidatedBy: text("invalidated_by").references(() => profiles.id, {
      onDelete: "set null",
    }),
    invalidatedAt: timestamp("invalidated_at", { withTimezone: true }),
    invalidationReason: text("invalidation_reason"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    uniqueIndex("template_usage_template_user_month_unique").on(
      table.templateId,
      table.userId,
      table.rankingMonth,
    ),
    index("template_usage_creator_month_idx").on(
      table.creatorId,
      table.rankingMonth,
    ),
    index("template_usage_template_idx").on(table.templateId),
  ],
);

export const siteSettings = pgTable(
  "site_settings",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    key: text("key").notNull().unique(),
    value: jsonb("value").$type<unknown>().notNull(),
    group: text("group").notNull().default("general"),
    updatedBy: text("updated_by").references(() => profiles.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [index("site_settings_group_idx").on(table.group)],
);

export const adminActivityLogs = pgTable(
  "admin_activity_logs",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    adminId: text("admin_id").references(() => profiles.id, {
      onDelete: "set null",
    }),
    adminName: text("admin_name").notNull(),
    action: text("action").notNull(),
    resourceType: text("resource_type").notNull(),
    resourceId: text("resource_id"),
    description: text("description").notNull(),
    previousValues: jsonb("previous_values").$type<unknown>(),
    updatedValues: jsonb("updated_values").$type<unknown>(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("admin_activity_admin_idx").on(table.adminId),
    index("admin_activity_action_idx").on(table.action),
    index("admin_activity_created_idx").on(table.createdAt),
  ],
);

export type SiteSetting = typeof siteSettings.$inferSelect;
export type AdminActivityLog = typeof adminActivityLogs.$inferSelect;

export type Profile = typeof profiles.$inferSelect;
export type Destination = typeof destinations.$inferSelect;
export type Template = typeof templates.$inferSelect;
export type TemplateDay = typeof templateDays.$inferSelect;
export type TemplateActivity = typeof templateActivities.$inferSelect;
export type Trip = typeof trips.$inferSelect;
export type TemplateUsageEvent = typeof templateUsageEvents.$inferSelect;
