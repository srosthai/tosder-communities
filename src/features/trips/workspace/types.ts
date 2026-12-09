import type {
  ActivityStatus,
  ActivityType,
  ItinerarySnapshot,
  TravelCategory,
} from "@/lib/types";
import { normalizeActivityStatus } from "@/lib/types";
import { coordinatesFromMapUrl, isGeoPoint } from "@/lib/geo";
import { formatCurrency } from "@/lib/utils";

export const WORKSPACE_TABS = ["itinerary", "map", "budget", "notes"] as const;

export type WorkspaceTab = (typeof WORKSPACE_TABS)[number];

export function isWorkspaceTab(value: unknown): value is WorkspaceTab {
  return (
    typeof value === "string" &&
    (WORKSPACE_TABS as readonly string[]).includes(value)
  );
}

export type WorkspaceSourceTemplate = {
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

export type WorkspaceDestination = {
  id: string;
  name: string;
  province: string;
  category: TravelCategory;
  coverImageUrl: string;
  latitude: number | null;
  longitude: number | null;
  code: string | null;
};

export type WorkspaceTrip = {
  id: string;
  title: string;
  startDate: string | null;
  itineraryData: ItinerarySnapshot;
  sourceTemplate: WorkspaceSourceTemplate | null;
  destinations: WorkspaceDestination[];
};

export type ActivityState = {
  id: string;
  title: string;
  activityType: ActivityType;
  startTime: string;
  endTime: string;
  location: string;
  destinationId: string;
  description: string;
  estimatedCost: number;
  status: ActivityStatus;
  sourceActivityId: string | null;
  mapUrl: string;
  coverImageUrl: string;
  galleryUrls: string[];
  timeLabel: string;
  /** True when the original snapshot stored no usable cost. */
  costUnknown?: boolean;
};

export type DayState = {
  id: string;
  title: string;
  description: string;
  activities: ActivityState[];
};

export type WorkspaceStop = {
  id: string;
  dayId: string;
  dayIndex: number;
  dayNumber: number;
  /** 1-based position inside its day, matching the itinerary timeline. */
  number: number;
  /** 1-based position across the whole trip. */
  globalNumber: number;
  title: string;
  activityType: ActivityType;
  startTime: string;
  endTime: string;
  location: string;
  description: string;
  estimatedCost: number;
  costUnknown: boolean;
  status: ActivityStatus;
  destinationId: string | null;
  destinationName: string | null;
  destinationProvince: string | null;
  destinationCategory: TravelCategory | null;
  coverImageUrl: string | null;
  galleryUrls: string[];
  latitude: number | null;
  longitude: number | null;
  mapped: boolean;
};

export type DayProgress = {
  total: number;
  activeTotal: number;
  completed: number;
  skipped: number;
  onTrip: number;
  percent: number;
};

export type CostSummary = {
  total: number;
  knownCount: number;
  freeCount: number;
  unknownCount: number;
  completedEstimate: number;
};

export function uid() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2);
}

export function buildInitialDays(snapshot: ItinerarySnapshot): DayState[] {
  return snapshot.days.map((day) => ({
    id: uid(),
    title: day.title,
    description: day.description ?? "",
    activities: day.activities.map((activity) => {
      const rawCost = activity.estimatedCost as number | null | undefined;
      const costUnknown =
        activity.costUnknown === true ||
        rawCost === null ||
        rawCost === undefined ||
        !Number.isFinite(Number(rawCost));
      return {
        id: uid(),
        title: activity.title,
        activityType: activity.activityType,
        startTime: activity.startTime,
        endTime: activity.endTime,
        location: activity.location,
        destinationId: activity.destinationId ?? "",
        description: activity.description,
        estimatedCost: costUnknown ? 0 : Number(rawCost),
        status: normalizeActivityStatus(activity.status),
        sourceActivityId: activity.sourceActivityId ?? null,
        mapUrl: activity.mapUrl ?? "",
        coverImageUrl: activity.coverImageUrl ?? "",
        galleryUrls: activity.galleryUrls ?? [],
        timeLabel: activity.timeLabel ?? "",
        costUnknown,
      };
    }),
  }));
}

export function blankActivity(): ActivityState {
  return {
    id: uid(),
    title: "",
    activityType: "Attraction",
    startTime: "09:00",
    endTime: "10:30",
    location: "",
    destinationId: "",
    description: "",
    estimatedCost: 0,
    status: "planned",
    sourceActivityId: null,
    mapUrl: "",
    coverImageUrl: "",
    galleryUrls: [],
    timeLabel: "",
  };
}

export function blankDay(number: number): DayState {
  return {
    id: uid(),
    title: `Day ${number}`,
    description: "",
    activities: [],
  };
}

/**
 * Keeps generated "Day N" titles aligned with the visible day order. Custom
 * titles are left untouched.
 */
export function renumberAutoDayTitles(days: DayState[]): DayState[] {
  return days.map((day, index) =>
    /^Day \d+$/i.test(day.title)
      ? { ...day, title: `Day ${index + 1}` }
      : day,
  );
}

export function serializeWorkspace({
  title,
  startDate,
  notes,
  days,
}: {
  title: string;
  startDate: string;
  notes: string;
  days: DayState[];
}) {
  return JSON.stringify({
    title: title.trim(),
    startDate,
    notes: notes.trim(),
    days: days.map((day) => ({
      title: day.title.trim(),
      description: day.description.trim(),
      activities: day.activities.map((activity) => ({
        title: activity.title.trim(),
        activityType: activity.activityType,
        startTime: activity.startTime,
        endTime: activity.endTime,
        location: activity.location.trim(),
        destinationId: activity.destinationId,
        description: activity.description.trim(),
        estimatedCost: Number(activity.estimatedCost) || 0,
        costUnknown: Boolean(activity.costUnknown),
        status: activity.status,
        sourceActivityId: activity.sourceActivityId,
        mapUrl: activity.mapUrl,
        coverImageUrl: activity.coverImageUrl,
        galleryUrls: activity.galleryUrls,
        timeLabel: activity.timeLabel,
      })),
    })),
  });
}

export function resolveDestination(
  activity: { destinationId?: string | null; location?: string | null },
  destinations: WorkspaceDestination[],
) {
  if (activity.destinationId) {
    const linked = destinations.find(
      (destination) => destination.id === activity.destinationId,
    );
    if (linked) return linked;
  }
  const location = activity.location?.trim().toLowerCase();
  if (!location) return null;
  return (
    destinations.find(
      (destination) => destination.name.trim().toLowerCase() === location,
    ) ?? null
  );
}

export function buildStops(
  days: DayState[],
  destinations: WorkspaceDestination[],
): WorkspaceStop[] {
  let globalNumber = 0;
  return days.flatMap((day, dayIndex) =>
    day.activities.map((activity, activityIndex) => {
      const destination = resolveDestination(activity, destinations);
      const point = coordinatesFromMapUrl(activity.mapUrl) ?? {
        latitude: destination?.code ? null : destination?.latitude ?? null,
        longitude: destination?.code ? null : destination?.longitude ?? null,
      };
      const mapped = isGeoPoint(point);
      globalNumber += 1;
      return {
        id: activity.id,
        dayId: day.id,
        dayIndex,
        dayNumber: dayIndex + 1,
        number: activityIndex + 1,
        globalNumber,
        title: activity.title,
        activityType: activity.activityType,
        startTime: activity.startTime,
        endTime: activity.endTime,
        location: activity.location,
        description: activity.description,
        estimatedCost: Number(activity.estimatedCost) || 0,
        costUnknown: Boolean(activity.costUnknown),
        status: activity.status,
        destinationId: destination?.id ?? null,
        destinationName: destination?.name ?? null,
        destinationProvince: destination?.province ?? null,
        destinationCategory: destination?.category ?? null,
        coverImageUrl: activity.coverImageUrl || activity.galleryUrls[0] || (destination?.code ? null : destination?.coverImageUrl) || null,
        galleryUrls: activity.galleryUrls ?? [],
        latitude: mapped ? point.latitude : null,
        longitude: mapped ? point.longitude : null,
        mapped,
      };
    }),
  );
}

export function previousMappedStop(stops: WorkspaceStop[], id: string | null) {
  if (!id) return null;
  const index = stops.findIndex((stop) => stop.id === id);
  if (index < 0) return null;
  for (let cursor = index - 1; cursor >= 0; cursor -= 1) {
    if (stops[cursor].mapped) return stops[cursor];
  }
  return null;
}

export function getProgress(days: DayState[]): DayProgress {
  let total = 0;
  let skipped = 0;
  let completed = 0;
  let onTrip = 0;
  for (const day of days) {
    for (const activity of day.activities) {
      total += 1;
      if (activity.status === "skipped") skipped += 1;
      if (activity.status === "completed") completed += 1;
      if (activity.status === "on_trip") onTrip += 1;
    }
  }
  const activeTotal = Math.max(0, total - skipped);
  const percent =
    activeTotal === 0
      ? 0
      : Math.round((Math.min(completed, activeTotal) / activeTotal) * 100);
  return { total, activeTotal, completed, skipped, onTrip, percent };
}

export function getCostSummary(days: DayState[]): CostSummary {
  let total = 0;
  let knownCount = 0;
  let freeCount = 0;
  let unknownCount = 0;
  let completedEstimate = 0;

  for (const day of days) {
    for (const activity of day.activities) {
      if (activity.costUnknown) {
        unknownCount += 1;
        continue;
      }
      const cost = Number(activity.estimatedCost);
      if (!Number.isFinite(cost) || cost < 0) {
        unknownCount += 1;
        continue;
      }
      total += cost;
      if (activity.status === "completed") completedEstimate += cost;
      if (cost === 0) {
        freeCount += 1;
      } else {
        knownCount += 1;
      }
    }
  }

  return { total, knownCount, freeCount, unknownCount, completedEstimate };
}

export function costLabel(value: number, unknown = false) {
  if (unknown) return "Not costed";
  if (!value) return "Free";
  return formatCurrency(value);
}

export function primaryDestination(stops: WorkspaceStop[]) {
  const counts = new Map<string, { name: string; province: string; count: number }>();
  for (const stop of stops) {
    if (!stop.destinationName || !stop.destinationProvince) continue;
    const current = counts.get(stop.destinationName);
    if (current) {
      current.count += 1;
    } else {
      counts.set(stop.destinationName, {
        name: stop.destinationName,
        province: stop.destinationProvince,
        count: 1,
      });
    }
  }
  const ranked = Array.from(counts.values()).sort(
    (a, b) => b.count - a.count || a.name.localeCompare(b.name),
  );
  return ranked[0] ?? null;
}

export function primaryProvince(
  stops: WorkspaceStop[],
  sourceTemplate: WorkspaceSourceTemplate | null,
) {
  const top = primaryDestination(stops);
  if (top?.province) return top.province;
  if (sourceTemplate?.province) return sourceTemplate.province;
  return "Cambodia";
}

export function tripCover(
  sourceTemplate: WorkspaceSourceTemplate | null,
  stops: WorkspaceStop[],
) {
  if (sourceTemplate?.coverImageUrl) {
    return {
      src: sourceTemplate.coverImageUrl,
      alt: `${sourceTemplate.title}, ${sourceTemplate.province}`,
      kind: "template" as const,
    };
  }
  const stop = stops.find((item) => Boolean(item.coverImageUrl));
  if (stop?.coverImageUrl) {
    return {
      src: stop.coverImageUrl,
      alt: stop.destinationName ?? stop.title,
      kind: "destination" as const,
    };
  }
  return null;
}

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

const shortDateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

function parseDateOnly(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }
  return date;
}

function addDays(date: Date, days: number) {
  return new Date(date.getTime() + days * 24 * 60 * 60 * 1000);
}

export function formatTripDateRange(
  startDate: string | null | undefined,
  dayCount: number,
) {
  if (!startDate) return "Dates not set";
  const start = parseDateOnly(startDate);
  if (!start) return "Dates not set";
  const safeCount = Math.max(1, dayCount);
  const end = addDays(start, safeCount - 1);
  if (safeCount === 1) return dateFormatter.format(start);
  return `${shortDateFormatter.format(start)} – ${dateFormatter.format(end)}`;
}

export function formatDayDate(
  startDate: string | null | undefined,
  dayIndex: number,
) {
  if (!startDate) return null;
  const start = parseDateOnly(startDate);
  if (!start) return null;
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(addDays(start, dayIndex));
}

export function formatDayChipDate(
  startDate: string | null | undefined,
  dayIndex: number,
) {
  if (!startDate) return null;
  const start = parseDateOnly(startDate);
  if (!start) return null;
  return shortDateFormatter.format(addDays(start, dayIndex));
}

export function formatTimeRange(startTime: string, endTime: string) {
  return `${formatClock(startTime)} – ${formatClock(endTime)}`;
}

/** Deterministic 12-hour clock formatting (safe across server and browser). */
export function formatClock(value: string) {
  const [hoursRaw, minutesRaw] = value.split(":").map(Number);
  if (!Number.isFinite(hoursRaw) || !Number.isFinite(minutesRaw)) return value;
  const hours = ((hoursRaw % 24) + 24) % 24;
  const minutes = Math.min(59, Math.max(0, minutesRaw));
  const suffix = hours < 12 ? "AM" : "PM";
  const displayHour = hours % 12 === 0 ? 12 : hours % 12;
  return `${displayHour}:${String(minutes).padStart(2, "0")} ${suffix}`;
}

export const destinationTypeMap: Record<TravelCategory, ActivityType> = {
  Temples: "Attraction",
  Beaches: "Adventure",
  Mountains: "Adventure",
  Nature: "Adventure",
  Culture: "Attraction",
  Food: "Food",
  City: "Other",
  Adventure: "Adventure",
};
