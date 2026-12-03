import type { TemplateDetailData } from "@/db/queries";
import { coordinatesFromMapUrl, isGeoPoint } from "@/lib/geo";
import type { ActivityStatus, ActivityType } from "@/lib/types";

export type DetailTab = "itinerary" | "map" | "gallery";

export const DETAIL_TABS: Array<{ value: DetailTab; label: string }> = [
  { value: "itinerary", label: "Itinerary" },
  { value: "map", label: "Map" },
  { value: "gallery", label: "Gallery" },
];

export function isDetailTab(value: unknown): value is DetailTab {
  return value === "itinerary" || value === "map" || value === "gallery";
}

export type DetailStop = {
  id: string;
  dayId: string;
  dayNumber: number;
  /** 1-based position inside its day, so map markers match the timeline. */
  number: number;
  title: string;
  activityType: ActivityType;
  startTime: string;
  endTime: string;
  timeLabel: string;
  mapUrl: string;
  galleryUrls: string[];
  location: string;
  description: string;
  estimatedCost: number;
  destinationId: string | null;
  destinationName: string | null;
  destinationSlug: string | null;
  coverImageUrl: string | null;
  latitude: number | null;
  longitude: number | null;
  mapped: boolean;
  /** Per-viewer status from their latest copied trip; null when not tracking. */
  status: ActivityStatus | null;
};

export function buildStops(
  days: TemplateDetailData["days"],
  activityStatuses?: Record<string, ActivityStatus> | null,
): DetailStop[] {
  return days.flatMap((day) =>
    day.activities.map((activity, index) => {
      const explicitPoint = coordinatesFromMapUrl(activity.mapUrl);
      const point = explicitPoint ?? {
        latitude: activity.destinationCode ? null : activity.destinationLatitude,
        longitude: activity.destinationCode ? null : activity.destinationLongitude,
      } satisfies { latitude: number | null; longitude: number | null };
      const mapped = isGeoPoint(point);

      return {
        id: activity.id,
        dayId: day.id,
        dayNumber: day.dayNumber,
        number: index + 1,
        title: activity.title,
        activityType: activity.activityType,
        startTime: activity.startTime,
        endTime: activity.endTime,
        timeLabel: activity.timeLabel,
        mapUrl: activity.mapUrl,
        galleryUrls: activity.galleryUrls,
        location: activity.location,
        description: activity.description,
        estimatedCost: activity.estimatedCost,
        destinationId: activity.destinationId,
        destinationName: activity.destinationName,
        destinationSlug: activity.destinationSlug,
        coverImageUrl: activity.coverImageUrl || activity.galleryUrls[0] || activity.destinationCoverImageUrl,
        latitude: mapped ? point.latitude : null,
        longitude: mapped ? point.longitude : null,
        mapped,
        status: activityStatuses?.[activity.id] ?? null,
      };
    }),
  );
}

export type GalleryItem = {
  id: string;
  src: string;
  alt: string;
  place: string;
  caption: string;
};

/**
 * Keep only photography that actually belongs to this route: the template
 * cover plus destination covers. The same image can back several stops, so we
 * dedupe by URL. No placeholder or stock images are added.
 */
export function buildGallery(
  template: TemplateDetailData,
  stops: DetailStop[],
): GalleryItem[] {
  const seen = new Set<string>();
  const items: GalleryItem[] = [];

  const add = (item: GalleryItem) => {
    if (!item.src || seen.has(item.src)) return;
    seen.add(item.src);
    items.push(item);
  };

  const coverStop = stops.find(
    (stop) =>
      stop.coverImageUrl === template.coverImageUrl && Boolean(stop.destinationName),
  );

  const captionFor = (stop: DetailStop) => {
    if (!stop.destinationName) return stop.title;
    return stop.title.trim().toLowerCase() ===
      stop.destinationName.trim().toLowerCase()
      ? stop.location
      : stop.title;
  };

  add({
    id: "cover",
    src: template.coverImageUrl,
    alt: coverStop
      ? `${coverStop.destinationName} — ${captionFor(coverStop)}`
      : `${template.title}, ${template.province}`,
    place: coverStop?.destinationName ?? `${template.province}, Cambodia`,
    caption: coverStop ? captionFor(coverStop) : template.title,
  });

  for (const stop of stops) {
    if (stop.coverImageUrl) {
      add({ id: `${stop.id}-cover`, src: stop.coverImageUrl, alt: `${stop.title} cover photo`, place: stop.location || template.province, caption: stop.title });
    }
    for (const [index, src] of stop.galleryUrls.entries()) {
      add({ id: `${stop.id}-${index}`, src, alt: `${stop.title} photo ${index + 1}`, place: stop.location || template.province, caption: stop.title });
    }
    if (!stop.coverImageUrl || !stop.destinationName) continue;
    add({
      id: stop.id,
      src: stop.coverImageUrl,
      alt: `${stop.destinationName} — ${captionFor(stop)}`,
      place: stop.destinationName,
      caption: captionFor(stop),
    });
  }

  return items;
}

export function activityCountOf(days: TemplateDetailData["days"]) {
  return days.reduce((total, day) => total + day.activities.length, 0);
}

export function dayBudget(stops: DetailStop[]) {
  return stops.reduce((total, stop) => total + stop.estimatedCost, 0);
}

export function itinerarySupportText({
  durationDays,
  activityCount,
  province,
}: {
  durationDays: number;
  activityCount: number;
  province: string;
}) {
  const stops = `${activityCount} handpicked ${activityCount === 1 ? "stop" : "stops"}`;
  if (durationDays <= 1) {
    return `A full-day route with ${stops}.`;
  }
  return `A ${durationDays}-day route with ${stops} across ${province}.`;
}

/**
 * Deterministic 12-hour clock formatting. Intl/Date formatting on the server
 * and browser can disagree on timezone, which causes hydration mismatches.
 */
export function formatClockTime(value: string) {
  const [hoursRaw, minutesRaw] = value.split(":").map(Number);
  if (!Number.isFinite(hoursRaw) || !Number.isFinite(minutesRaw)) return value;
  const hours = ((hoursRaw % 24) + 24) % 24;
  const minutes = Math.min(59, Math.max(0, minutesRaw));
  const suffix = hours < 12 ? "AM" : "PM";
  const displayHour = hours % 12 === 0 ? 12 : hours % 12;
  return `${displayHour}:${String(minutes).padStart(2, "0")} ${suffix}`;
}
