import { z } from "zod";
import { ACTIVITY_TYPES, TRAVEL_CATEGORIES } from "@/lib/types";

/**
 * Draft templates may be incomplete. The database still requires non-null
 * strings, so empty values are stored as empty strings and are blocked by the
 * strict publish schema before a route can go public.
 */
const draftActivitySchema = z.object({
  title: z.string().trim().max(160).default(""),
  activityType: z.enum(ACTIVITY_TYPES).default("Attraction"),
  startTime: z.string().trim().max(5).default("09:00"),
  endTime: z.string().trim().max(5).default("10:00"),
  location: z.string().trim().max(240).default(""),
  destinationId: z
    .union([z.string().uuid(), z.literal("")])
    .nullable()
    .optional(),
  description: z.string().trim().max(2000).default(""),
  timeLabel: z.string().trim().max(160).default(""),
  mapUrl: z.string().trim().max(2048).refine((value) => !value || /^https?:\/\//i.test(value) && URL.canParse(value), "Enter a valid map link.").default(""),
  coverImageUrl: z.string().trim().max(2048).default(""),
  galleryUrls: z.array(z.string().trim().min(1).max(2048)).max(6, "Choose no more than 6 gallery photos.").default([]),
  estimatedCost: z.coerce.number().min(0).max(100000).default(0),
  sortOrder: z.number().int().min(0).default(0),
});

const draftDaySchema = z.object({
  title: z.string().trim().max(160).default(""),
  description: z.string().trim().max(1000).default(""),
  activities: z.array(draftActivitySchema).max(30).default([]),
});

export const TEMPLATE_DRAFT_TITLE = "Untitled route";

export const templateDraftInputSchema = z.object({
  title: z.string().trim().max(140).default(""),
  description: z.string().trim().max(2000).default(""),
  province: z.string().trim().max(100).default(""),
  category: z.enum(TRAVEL_CATEGORIES).default("Culture"),
  coverImageUrl: z.string().trim().max(2048).default(""),
  estimatedBudget: z.coerce.number().min(0).max(100000).default(0),
  status: z.literal("draft"),
  days: z.array(draftDaySchema).max(14).default([]),
});

export type TemplateDraftInput = z.infer<typeof templateDraftInputSchema>;

function safeTime(value: string, fallback: string) {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(value) ? value : fallback;
}

export function normalizeTemplateDraft(input: TemplateDraftInput) {
  return {
    title: input.title.trim() || TEMPLATE_DRAFT_TITLE,
    description: input.description.trim(),
    province: input.province.trim(),
    category: input.category,
    coverImageUrl: input.coverImageUrl.trim(),
    estimatedBudget: input.estimatedBudget,
    status: "draft" as const,
    days: input.days.map((day, dayIndex) => ({
      title: day.title.trim() || `Day ${dayIndex + 1}`,
      description: day.description.trim(),
      activities: day.activities.map((activity, activityIndex) => ({
        title: activity.title.trim(),
        activityType: activity.activityType,
        startTime: safeTime(activity.startTime, "09:00"),
        endTime: safeTime(activity.endTime, "10:00"),
        location: activity.location.trim(),
        destinationId: activity.destinationId || null,
        description: activity.description.trim(),
        timeLabel: activity.timeLabel,
        mapUrl: activity.mapUrl,
        coverImageUrl: activity.coverImageUrl,
        galleryUrls: activity.galleryUrls,
        estimatedCost: activity.estimatedCost,
        sortOrder: activityIndex,
      })),
    })),
  };
}
