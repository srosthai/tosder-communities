import { z } from "zod";
import { ACTIVITY_STATUSES, ACTIVITY_TYPES, TRAVEL_CATEGORIES } from "@/lib/types";

const imageUrlSchema = z
  .string()
  .trim()
  .min(1, "Add a cover image.")
  .max(2048)
  .refine(
    (value) => value.startsWith("/") || URL.canParse(value),
    "Enter a valid image URL or a local /images path.",
  );

export const activityInputSchema = z.object({
  id: z.string().optional(),
  title: z.string().trim().min(2, "Add an activity title.").max(160),
  activityType: z.enum(ACTIVITY_TYPES),
  startTime: z
    .string()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use a 24-hour time such as 09:30."),
  endTime: z
    .string()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use a 24-hour time such as 11:00."),
  location: z.string().trim().min(2, "Add a location.").max(240),
  destinationId: z.string().uuid().nullable().optional(),
  description: z.string().trim().max(2000).default(""),
  estimatedCost: z.coerce.number().min(0).max(100000).default(0),
  costUnknown: z.boolean().optional(),
  sortOrder: z.number().int().min(0).default(0),
  status: z.enum(ACTIVITY_STATUSES).optional().default("planned"),
  sourceActivityId: z.string().max(200).nullable().optional(),
  timeLabel: z.string().trim().max(160).default(""),
  mapUrl: z.string().trim().max(2048).refine((value) => !value || /^https?:\/\//i.test(value) && URL.canParse(value), "Enter a valid map link.").default(""),
  coverImageUrl: imageUrlSchema.or(z.literal("")).default(""),
  galleryUrls: z.array(imageUrlSchema).max(6, "Choose no more than 6 gallery photos.").default([]),
});

export const dayInputSchema = z.object({
  id: z.string().optional(),
  title: z.string().trim().min(2, "Give the day a short title.").max(160),
  description: z.string().trim().max(1000).default(""),
  activities: z
    .array(activityInputSchema)
    .min(1, "Add at least one activity to this day.")
    .max(30),
});

export const templateInputSchema = z.object({
  title: z.string().trim().min(6, "Use at least 6 characters.").max(140),
  description: z
    .string()
    .trim()
    .min(20, "Write at least 20 characters.")
    .max(2000),
  province: z.string().trim().min(2, "Choose a province.").max(100),
  category: z.enum(TRAVEL_CATEGORIES),
  coverImageUrl: imageUrlSchema,
  estimatedBudget: z.coerce.number().min(0).max(100000),
  status: z.enum(["draft", "published"]),
  days: z.array(dayInputSchema).min(1).max(14),
});

export const tripInputSchema = z.object({
  title: z.string().trim().min(2, "Give the trip a name.").max(140),
  startDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a valid start date.")
    .nullable()
    .or(z.literal("")),
  /** Private workspace notes. Optional so older clients cannot wipe them. */
  notes: z.string().trim().max(6000).optional(),
  days: z.array(dayInputSchema).min(1).max(30),
});

export type TemplateInput = z.infer<typeof templateInputSchema>;
export type TripInput = z.infer<typeof tripInputSchema>;


const slugSchema = z
  .string()
  .trim()
  .min(2, "Use at least 2 characters.")
  .max(90)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers, and hyphens.");

export const destinationAdminSchema = z.object({
  name: z.string().trim().min(2, "Add a destination name.").max(140),
  slug: slugSchema.optional().or(z.literal("")),
  province: z.string().trim().min(2, "Choose a province.").max(100),
  category: z.enum(TRAVEL_CATEGORIES),
  description: z
    .string()
    .trim()
    .min(20, "Write at least 20 characters.")
    .max(3000),
  coverImageUrl: imageUrlSchema,
  status: z.enum(["draft", "published", "archived"]),
  isFeatured: z.boolean().default(false),
  address: z.string().trim().max(300).default(""),
  latitude: z.string().trim().max(30).default(""),
  longitude: z.string().trim().max(30).default(""),
  entranceFee: z.coerce.number().min(0).max(100000).optional(),
  openingHours: z.string().trim().max(200).default(""),
  travelTips: z.string().trim().max(2000).default(""),
});

export const adminUserActionSchema = z.object({
  action: z.enum(["suspend", "reactivate", "set_role", "remove_role"]),
  reason: z.string().trim().max(500).optional(),
});

export const adminTemplateModerationSchema = z.object({
  status: z.enum(["draft", "published"]),
  reason: z.string().trim().max(1000).optional(),
});

export const adminSettingsSchema = z.object({
  siteName: z.string().trim().min(1).max(100).optional(),
  tagline: z.string().trim().max(160).optional(),
  description: z.string().trim().max(1000).optional(),
  contactEmail: z.string().trim().email().or(z.literal("")).optional(),
  contactPhone: z.string().trim().max(50).optional(),
  defaultLanguage: z.string().trim().max(20).optional(),
  defaultCurrency: z.string().trim().max(10).optional(),
  defaultTimezone: z.string().trim().max(60).optional(),
  publishingEnabled: z.boolean().optional(),
  reportingEnabled: z.boolean().optional(),
  rankingsEnabled: z.boolean().optional(),
  maintenanceMode: z.boolean().optional(),
});

export type DestinationAdminInput = z.infer<typeof destinationAdminSchema>;
export type AdminSettingsInput = z.infer<typeof adminSettingsSchema>;
