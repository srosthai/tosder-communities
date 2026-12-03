export const TRAVEL_CATEGORIES = [
  "Temples",
  "Beaches",
  "Mountains",
  "Nature",
  "Culture",
  "Food",
  "City",
  "Adventure",
] as const;

export type TravelCategory = (typeof TRAVEL_CATEGORIES)[number];

export const ACTIVITY_TYPES = [
  "Attraction",
  "Food",
  "Transportation",
  "Accommodation",
  "Shopping",
  "Rest",
  "Adventure",
  "Other",
] as const;

export type ActivityType = (typeof ACTIVITY_TYPES)[number];

export const ACTIVITY_STATUSES = [
  "planned",
  "on_trip",
  "completed",
  "skipped",
] as const;

export type ActivityStatus = (typeof ACTIVITY_STATUSES)[number];

export const ACTIVITY_STATUS_LABELS: Record<ActivityStatus, string> = {
  planned: "Planned",
  on_trip: "On Trip",
  completed: "Completed",
  skipped: "Skipped",
};

export function isActivityStatus(value: unknown): value is ActivityStatus {
  return (
    typeof value === "string" &&
    (ACTIVITY_STATUSES as readonly string[]).includes(value)
  );
}

export function normalizeActivityStatus(value: unknown): ActivityStatus {
  return isActivityStatus(value) ? value : "planned";
}

export type ItineraryActivity = {
  id?: string;
  title: string;
  activityType: ActivityType;
  startTime: string;
  endTime: string;
  location: string;
  destinationId?: string | null;
  destinationName?: string | null;
  mapUrl?: string;
  coverImageUrl?: string;
  galleryUrls?: string[];
  timeLabel?: string;
  description: string;
  estimatedCost: number;
  /** True when no usable estimate was recorded. Explicit $0 is a real Free. */
  costUnknown?: boolean;
  sortOrder: number;
  status?: ActivityStatus;
  sourceActivityId?: string | null;
};

export type ItineraryDaySnapshot = {
  id?: string;
  dayNumber: number;
  title: string;
  description: string;
  activities: ItineraryActivity[];
};

export type ItinerarySnapshot = {
  version: 1;
  days: ItineraryDaySnapshot[];
  /** Private free-text notes for a personal trip. Never copied back to a template. */
  notes?: string;
  source?: {
    templateId: string;
    templateTitle: string;
    creatorId: string;
    creatorName: string;
  };
};
