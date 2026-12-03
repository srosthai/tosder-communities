import type { TemplateEditData } from "@/db/queries";
import {
  ACTIVITY_TYPES,
  TRAVEL_CATEGORIES,
  type ActivityType,
  type TravelCategory,
} from "@/lib/types";
import { formatCurrency, pluralize } from "@/lib/utils";

export type StudioStep = 0 | 1 | 2 | 3;

export const STUDIO_STEPS = [
  {
    id: 1,
    label: "Trip basics",
    shortLabel: "Basics",
    description: "Name the trip and set the scene.",
  },
  {
    id: 2,
    label: "Build your route",
    shortLabel: "Route",
    description: "Add days, stops, times, and costs.",
  },
  {
    id: 3,
    label: "Photos & gallery",
    shortLabel: "Photos",
    description: "Choose the cover and preview the real gallery.",
  },
  {
    id: 4,
    label: "Review & publish",
    shortLabel: "Review",
    description: "Check the details, then share it.",
  },
] as const satisfies ReadonlyArray<{
  id: 1 | 2 | 3 | 4;
  label: string;
  shortLabel: string;
  description: string;
}>;

export type DestinationOption = {
  id: string;
  name: string;
  province: string;
  category: TravelCategory;
  coverImageUrl: string;
  address?: string | null;
  latitude?: number | null;
  longitude?: number | null;
};

export type CreatorInfo = {
  id?: string;
  name: string;
  avatarUrl?: string | null;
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
  timeLabel: string;
  mapUrl: string;
  coverImageUrl: string;
  galleryUrls: string[];
  /**
   * `null` means the creator has not set a cost yet. It is intentionally
   * different from an explicit 0, which means the stop is free.
   */
  estimatedCost: number | null;
};

export type DayState = {
  id: string;
  title: string;
  description: string;
  activities: ActivityState[];
};

export type BuilderState = {
  title: string;
  description: string;
  province: string;
  category: TravelCategory;
  coverImageUrl: string;
  estimatedBudget: string;
  status: "draft" | "published";
  days: DayState[];
};

export type IssueTarget = {
  step: StudioStep;
  fieldId?: string;
  dayId?: string;
  activityId?: string;
};

export type StudioIssue = {
  path: string;
  message: string;
  target: IssueTarget;
};

export type CostSummary = {
  total: number;
  stopCount: number;
  unknownCount: number;
  freeCount: number;
};

export type GalleryItem = {
  id: string;
  src: string;
  alt: string;
  place: string;
  caption: string;
  isCover: boolean;
};

export type CoverLibraryItem = {
  id: string;
  image: string;
  name: string;
  province: string;
  relevant: boolean;
};

export type RouteCoverage = {
  total: number;
  linked: number;
  mapped: number;
  linkedWithoutCoordinates: number;
  unlinked: number;
};

export const uid = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2);

export const blankActivity = (type: ActivityType = "Attraction"): ActivityState => ({
  id: uid(),
  title: "",
  activityType: type,
  startTime: "09:00",
  endTime: "10:30",
  location: "",
  destinationId: "",
  description: "",
  timeLabel: "",
  mapUrl: "",
  coverImageUrl: "",
  galleryUrls: [],
  estimatedCost: null,
});

export const blankDay = (number: number): DayState => ({
  id: uid(),
  title: `Day ${number}`,
  description: "",
  activities: [blankActivity()],
});

export function createInitialState(initial?: TemplateEditData | null): BuilderState {
  if (!initial) {
    return {
      title: "",
      description: "",
      province: "",
      category: "Temples",
      coverImageUrl: "",
      estimatedBudget: "100",
      status: "draft",
      days: [blankDay(1)],
    };
  }

  return {
    title: initial.title,
    description: initial.description,
    province: initial.province,
    category: initial.category,
    coverImageUrl: initial.coverImageUrl,
    estimatedBudget: String(initial.estimatedBudget),
    status: initial.status,
    days: initial.days.map((day) => ({
      id: day.id,
      title: day.title,
      description: day.description,
      activities: day.activities.map((activity) => ({
        id: activity.id,
        title: activity.title,
        activityType: activity.activityType,
        startTime: activity.startTime,
        endTime: activity.endTime,
        location: activity.location,
        destinationId: activity.destinationId ?? "",
        description: activity.description,
        timeLabel: activity.timeLabel,
        mapUrl: activity.mapUrl,
        coverImageUrl: activity.coverImageUrl,
        galleryUrls: activity.galleryUrls,
        estimatedCost: activity.estimatedCost,
      })),
    })),
  };
}

export function moveItem<T>(items: T[], index: number, direction: -1 | 1): T[] {
  const target = index + direction;
  if (target < 0 || target >= items.length) return items;
  const next = [...items];
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}

export function cloneActivity(activity: ActivityState): ActivityState {
  return { ...activity, id: uid() };
}

export function cloneDay(day: DayState, number: number): DayState {
  return {
    id: uid(),
    title: day.title || `Day ${number}`,
    description: day.description,
    activities: day.activities.map(cloneActivity),
  };
}

/**
 * Local recovery is best-effort data from this browser. Keep it inside the
 * same bounds as the server schema before letting it back into the editor.
 */
export function sanitizeRecoveredState(value: BuilderState): BuilderState {
  return {
    title: typeof value.title === "string" ? value.title.slice(0, 140) : "",
    description:
      typeof value.description === "string"
        ? value.description.slice(0, 2000)
        : "",
    province:
      typeof value.province === "string" ? value.province.slice(0, 100) : "",
    category: TRAVEL_CATEGORIES.includes(value.category)
      ? value.category
      : "Temples",
    coverImageUrl:
      typeof value.coverImageUrl === "string"
        ? value.coverImageUrl.slice(0, 2048)
        : "",
    estimatedBudget:
      typeof value.estimatedBudget === "string"
        ? value.estimatedBudget.slice(0, 16)
        : Number.isFinite(value.estimatedBudget)
          ? String(value.estimatedBudget)
          : "100",
    status: value.status === "published" ? "published" : "draft",
    days: value.days.slice(0, 14).map((day, dayIndex) => ({
      id: typeof day.id === "string" ? day.id : uid(),
      title:
        typeof day.title === "string" && day.title.trim()
          ? day.title.slice(0, 160)
          : `Day ${dayIndex + 1}`,
      description:
        typeof day.description === "string" ? day.description.slice(0, 1000) : "",
      activities: day.activities.slice(0, 30).map((activity) => ({
        id: typeof activity.id === "string" ? activity.id : uid(),
        title:
          typeof activity.title === "string" ? activity.title.slice(0, 160) : "",
        activityType: ACTIVITY_TYPES.includes(activity.activityType)
          ? activity.activityType
          : "Attraction",
        startTime: TIME_PATTERN.test(activity.startTime)
          ? activity.startTime
          : "09:00",
        endTime: TIME_PATTERN.test(activity.endTime) ? activity.endTime : "10:30",
        location:
          typeof activity.location === "string"
            ? activity.location.slice(0, 240)
            : "",
        destinationId:
          typeof activity.destinationId === "string"
            ? activity.destinationId
            : "",
        description:
          typeof activity.description === "string"
            ? activity.description.slice(0, 2000)
            : "",
        timeLabel: typeof activity.timeLabel === "string" ? activity.timeLabel.slice(0, 160) : "",
        mapUrl: typeof activity.mapUrl === "string" ? activity.mapUrl.slice(0, 2048) : "",
        coverImageUrl: typeof activity.coverImageUrl === "string" ? activity.coverImageUrl.slice(0, 2048) : "",
        galleryUrls: Array.isArray(activity.galleryUrls) ? activity.galleryUrls.filter((url): url is string => typeof url === "string").slice(0, 8) : [],
        estimatedCost:
          activity.estimatedCost === null
            ? null
            : Number.isFinite(activity.estimatedCost)
              ? Math.min(100000, Math.max(0, activity.estimatedCost))
              : null,
      })),
    })),
  };
}

export const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

export function isValidImageUrl(value: string) {
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > 2048) return false;
  if (trimmed.startsWith("/")) return true;
  try {
    return URL.canParse(trimmed);
  } catch {
    return false;
  }
}

export function destinationLabel(destination: DestinationOption) {
  return `${destination.name}, ${destination.province}`;
}

export function costLabel(cost: number | null) {
  if (cost === null) return "Cost not set";
  if (cost === 0) return "Free";
  return formatCurrency(cost);
}

export function summarizeCosts(days: DayState[]): CostSummary {
  let total = 0;
  let stopCount = 0;
  let unknownCount = 0;
  let freeCount = 0;

  for (const day of days) {
    for (const activity of day.activities) {
      stopCount += 1;
      if (activity.estimatedCost === null) {
        unknownCount += 1;
      } else if (activity.estimatedCost === 0) {
        freeCount += 1;
      } else {
        total += activity.estimatedCost;
      }
    }
  }

  return { total, stopCount, unknownCount, freeCount };
}

export function dayCostSummary(day: DayState) {
  return summarizeCosts([day]);
}

export function activityCount(days: DayState[]) {
  return days.reduce((total, day) => total + day.activities.length, 0);
}

export function dayCostLabel(summary: CostSummary) {
  if (summary.stopCount === 0) return "No stops";
  if (summary.unknownCount > 0) {
    const base = summary.total > 0 ? formatCurrency(summary.total) : formatCurrency(0);
    return `${base} + ${pluralize(summary.unknownCount, "cost")} unset`;
  }
  if (summary.total === 0 && summary.freeCount > 0) return "Free";
  return formatCurrency(summary.total);
}

export function budgetComparison(total: number, estimate: number) {
  const delta = total - estimate;
  if (Math.abs(delta) < 0.5) {
    return { tone: "match" as const, text: "Matches your estimate." };
  }
  if (delta > 0) {
    return {
      tone: "over" as const,
      text: `${formatCurrency(delta)} over your estimate.`,
    };
  }
  return {
    tone: "under" as const,
    text: `${formatCurrency(Math.abs(delta))} under your estimate.`,
  };
}

export function routeCoverage(
  days: DayState[],
  destinations: DestinationOption[],
): RouteCoverage {
  const byId = new Map(destinations.map((destination) => [destination.id, destination]));
  let total = 0;
  let linked = 0;
  let mapped = 0;
  let linkedWithoutCoordinates = 0;
  let unlinked = 0;

  for (const day of days) {
    for (const activity of day.activities) {
      total += 1;
      const destination = byId.get(activity.destinationId);
      if (!destination) {
        unlinked += 1;
        continue;
      }
      linked += 1;
      if (destination.latitude != null && destination.longitude != null) {
        mapped += 1;
      } else {
        linkedWithoutCoordinates += 1;
      }
    }
  }

  return { total, linked, mapped, linkedWithoutCoordinates, unlinked };
}

/**
 * Mirrors the public gallery: the template cover plus the covers of
 * destination-linked stops, deduped by image URL. Nothing is invented.
 */
export function buildStudioGallery(
  state: BuilderState,
  destinations: DestinationOption[],
): GalleryItem[] {
  const byId = new Map(destinations.map((destination) => [destination.id, destination]));
  const seen = new Set<string>();
  const items: GalleryItem[] = [];

  const add = (item: GalleryItem) => {
    if (!item.src || seen.has(item.src)) return;
    seen.add(item.src);
    items.push(item);
  };

  const linkedStops = state.days.flatMap((day) =>
    day.activities
      .map((activity) => ({
        activity,
        destination: byId.get(activity.destinationId),
      }))
      .filter((entry): entry is { activity: ActivityState; destination: DestinationOption } =>
        Boolean(entry.destination),
      ),
  );

  const coverStop = linkedStops.find(
    (entry) => entry.destination.coverImageUrl === state.coverImageUrl,
  );

  if (state.coverImageUrl) {
    add({
      id: "cover",
      src: state.coverImageUrl,
      alt: coverStop
        ? `${coverStop.destination.name} — ${coverStop.activity.title}`
        : `${state.title || "Trip"} cover photo`,
      place:
        coverStop?.destination.name ?? (state.province || "Trip cover"),
      caption:
        coverStop && coverStop.activity.title.trim()
          ? coverStop.activity.title
          : state.title || "Route cover",
      isCover: true,
    });
  }

  for (const { activity, destination } of linkedStops) {
    add({
      id: `destination-${destination.id}`,
      src: destination.coverImageUrl,
      alt: `${destination.name} — ${activity.title || destination.name}`,
      place: destination.name,
      caption: activity.title || destination.name,
      isCover: false,
    });
  }

  for (const activity of state.days.flatMap((day) => day.activities)) {
    if (activity.coverImageUrl) {
      add({ id: `activity-${activity.id}-cover`, src: activity.coverImageUrl, alt: `${activity.title} cover photo`, place: state.province || "Trip photo", caption: activity.title || "Activity", isCover: false });
    }
    for (const [index, src] of activity.galleryUrls.entries()) {
      add({ id: `activity-${activity.id}-${index}`, src, alt: `${activity.title} photo ${index + 1}`, place: state.province || "Trip photo", caption: activity.title || "Activity", isCover: false });
    }
  }

  return items;
}

export function buildCoverLibrary(
  state: BuilderState,
  destinations: DestinationOption[],
): CoverLibraryItem[] {
  const selectedDestinationIds = new Set(
    state.days.flatMap((day) =>
      day.activities
        .map((activity) => activity.destinationId)
        .filter(Boolean),
    ),
  );
  const seen = new Set<string>();
  const items: CoverLibraryItem[] = [];

  for (const destination of destinations) {
    if (!destination.coverImageUrl || seen.has(destination.coverImageUrl)) continue;
    seen.add(destination.coverImageUrl);
    items.push({
      id: destination.id,
      image: destination.coverImageUrl,
      name: destination.name,
      province: destination.province,
      relevant:
        selectedDestinationIds.has(destination.id) ||
        (Boolean(state.province) && destination.province === state.province),
    });
  }

  return items.sort((a, b) => {
    if (a.relevant !== b.relevant) return a.relevant ? -1 : 1;
    return a.name.localeCompare(b.name);
  });
}

export function derivedProvinces(
  state: BuilderState,
  destinations: DestinationOption[],
) {
  const byId = new Map(destinations.map((destination) => [destination.id, destination]));
  const provinces = new Set<string>();
  if (state.province) provinces.add(state.province);
  for (const day of state.days) {
    for (const activity of day.activities) {
      const destination = byId.get(activity.destinationId);
      if (destination) provinces.add(destination.province);
    }
  }
  return Array.from(provinces);
}

function basicsIssues(state: BuilderState): StudioIssue[] {
  const issues: StudioIssue[] = [];
  const title = state.title.trim();
  const description = state.description.trim();
  const province = state.province.trim();

  if (title.length < 6) {
    issues.push({
      path: "title",
      message: "Use at least 6 characters.",
      target: { step: 0, fieldId: "studio-title" },
    });
  } else if (title.length > 140) {
    issues.push({
      path: "title",
      message: "Keep the title under 140 characters.",
      target: { step: 0, fieldId: "studio-title" },
    });
  }

  if (description.length < 20) {
    issues.push({
      path: "description",
      message: "Write at least 20 characters.",
      target: { step: 0, fieldId: "studio-description" },
    });
  } else if (description.length > 2000) {
    issues.push({
      path: "description",
      message: "Keep the description under 2,000 characters.",
      target: { step: 0, fieldId: "studio-description" },
    });
  }

  if (province.length < 2) {
    issues.push({
      path: "province",
      message: "Choose a province.",
      target: { step: 0, fieldId: "studio-province" },
    });
  } else if (province.length > 100) {
    issues.push({
      path: "province",
      message: "Keep the province name under 100 characters.",
      target: { step: 0, fieldId: "studio-province" },
    });
  }

  if (!TRAVEL_CATEGORIES.includes(state.category)) {
    issues.push({
      path: "category",
      message: "Choose a trip style.",
      target: { step: 0, fieldId: "studio-category" },
    });
  }

  if (!state.coverImageUrl.trim()) {
    issues.push({
      path: "coverImageUrl",
      message: "Add a cover image.",
      target: { step: 0, fieldId: "studio-cover" },
    });
  } else if (!isValidImageUrl(state.coverImageUrl)) {
    issues.push({
      path: "coverImageUrl",
      message: "Enter a valid image URL or a local /images path.",
      target: { step: 0, fieldId: "studio-cover" },
    });
  }

  if (
    !/^\d+(?:\.\d{1,2})?$/.test(state.estimatedBudget) ||
    Number(state.estimatedBudget) > 100000
  ) {
    issues.push({
      path: "estimatedBudget",
      message: "Enter an amount from 0 to 100,000 USD with up to two decimal places.",
      target: { step: 0, fieldId: "studio-budget" },
    });
  }

  return issues;
}

function routeIssues(state: BuilderState, requireCosts: boolean): StudioIssue[] {
  const issues: StudioIssue[] = [];

  if (state.days.length < 1) {
    issues.push({
      path: "days",
      message: "Add at least one day.",
      target: { step: 1, fieldId: "studio-add-day" },
    });
    return issues;
  }

  if (state.days.length > 14) {
    issues.push({
      path: "days",
      message: "Templates can have at most 14 days.",
      target: { step: 1, fieldId: "studio-add-day" },
    });
  }

  state.days.forEach((day, dayIndex) => {
    const dayPath = `days.${dayIndex}`;
    const dayTitle = day.title.trim();

    if (dayTitle.length < 2) {
      issues.push({
        path: `${dayPath}.title`,
        message: `Give day ${dayIndex + 1} a short title.`,
        target: {
          step: 1,
          dayId: day.id,
          fieldId: `studio-day-title-${day.id}`,
        },
      });
    } else if (dayTitle.length > 160) {
      issues.push({
        path: `${dayPath}.title`,
        message: `Day ${dayIndex + 1}'s title is too long.`,
        target: {
          step: 1,
          dayId: day.id,
          fieldId: `studio-day-title-${day.id}`,
        },
      });
    }

    if (day.description.length > 1000) {
      issues.push({
        path: `${dayPath}.description`,
        message: `Day ${dayIndex + 1}'s note is too long.`,
        target: {
          step: 1,
          dayId: day.id,
          fieldId: `studio-day-description-${day.id}`,
        },
      });
    }

    if (day.activities.length === 0) {
      issues.push({
        path: `${dayPath}.activities`,
        message: `Add at least one activity to day ${dayIndex + 1}.`,
        target: { step: 1, dayId: day.id, fieldId: "studio-add-activity" },
      });
    }

    day.activities.forEach((activity, activityIndex) => {
      const path = `days.${dayIndex}.activities.${activityIndex}`;
      const target = {
        step: 1 as const,
        dayId: day.id,
        activityId: activity.id,
      };
      const title = activity.title.trim();
      const location = activity.location.trim();

      if (title.length < 2) {
        issues.push({
          path: `${path}.title`,
          message: "Add a stop title (at least 2 characters).",
          target,
        });
      } else if (title.length > 160) {
        issues.push({
          path: `${path}.title`,
          message: "Keep the stop title under 160 characters.",
          target,
        });
      }

      if (location.length < 2) {
        issues.push({
          path: `${path}.location`,
          message: "Add a location for this stop.",
          target,
        });
      } else if (location.length > 240) {
        issues.push({
          path: `${path}.location`,
          message: "Keep the location under 240 characters.",
          target,
        });
      }

      if (!TIME_PATTERN.test(activity.startTime)) {
        issues.push({
          path: `${path}.startTime`,
          message: "Set a valid start time.",
          target,
        });
      }

      if (!TIME_PATTERN.test(activity.endTime)) {
        issues.push({
          path: `${path}.endTime`,
          message: "Set a valid end time.",
          target,
        });
      }

      if (activity.description.length > 2000) {
        issues.push({
          path: `${path}.description`,
          message: "Keep the stop note under 2,000 characters.",
          target,
        });
      }

      if (activity.estimatedCost !== null) {
        if (
          !Number.isFinite(activity.estimatedCost) ||
          activity.estimatedCost < 0 ||
          activity.estimatedCost > 100000
        ) {
          issues.push({
            path: `${path}.estimatedCost`,
            message: "Use a cost between 0 and 100,000 USD.",
            target,
          });
        }
      } else if (requireCosts) {
        issues.push({
          path: `${path}.estimatedCost`,
          message: "Set a cost for this stop. Enter 0 only if it is free.",
          target,
        });
      }
    });
  });

  return issues;
}

export function issuePathLabel(path: string, days: DayState[]) {
  const parts = path.split(".");
  if (parts[0] === "days") {
    const dayIndex = Number(parts[1]);
    const day = days[dayIndex];
    if (parts[2] === "activities" && parts[3] !== undefined) {
      const activity = day?.activities[Number(parts[3])];
      return `Day ${dayIndex + 1} · ${activity?.title || `stop ${Number(parts[3]) + 1}`}`;
    }
    if (parts[2] === "title") return `Day ${dayIndex + 1} title`;
    if (parts[2] === "description") return `Day ${dayIndex + 1} note`;
    return `Day ${dayIndex + 1}`;
  }

  const labels: Record<string, string> = {
    title: "Trip title",
    description: "Description",
    province: "Province",
    category: "Trip style",
    coverImageUrl: "Cover photo",
    estimatedBudget: "Budget estimate",
  };
  return labels[path] ?? "Trip details";
}

export function validateBasicsStep(state: BuilderState) {
  return basicsIssues(state).filter((issue) => issue.path !== "coverImageUrl");
}

export function validateRouteStep(state: BuilderState) {
  return routeIssues(state, false);
}

export function validateCoverStep(state: BuilderState) {
  return basicsIssues(state).filter((issue) => issue.path === "coverImageUrl");
}

export function buildBlockingIssues(state: BuilderState) {
  return [...basicsIssues(state), ...routeIssues(state, true)];
}

export type StudioRecommendation = {
  id: string;
  label: string;
  detail: string;
  target?: IssueTarget;
};

export function buildRecommendations(
  state: BuilderState,
  destinations: DestinationOption[],
  gallery: GalleryItem[],
): StudioRecommendation[] {
  const recommendations: StudioRecommendation[] = [];
  const coverage = routeCoverage(state.days, destinations);
  const costs = summarizeCosts(state.days);
  const comparison = budgetComparison(costs.total, Number(state.estimatedBudget) || 0);
  const allStops = state.days.flatMap((day) => day.activities);

  if (gallery.length < 3) {
    recommendations.push({
      id: "more-photos",
      label: "Bring in more real photos",
      detail:
        gallery.length <= 1
          ? "Link stops to destinations so their real covers can join the gallery."
          : "A few more destination-linked stops will fill out the public gallery.",
      target: {
        step: 1,
        dayId: state.days[0]?.id,
        fieldId: "studio-add-activity",
      },
    });
  }

  if (coverage.unlinked > 0) {
    const unlinked = state.days
      .map((day) => ({
        day,
        activity: day.activities.find((activity) => !activity.destinationId),
      }))
      .find((entry) => entry.activity);
    recommendations.push({
      id: "link-destinations",
      label: `Link ${pluralize(coverage.unlinked, "stop")} to destinations`,
      detail:
        "Linked stops get a map marker and can add their real cover photo to the gallery.",
      target: {
        step: 1,
        dayId: unlinked?.day.id,
        activityId: unlinked?.activity?.id,
      },
    });
  }

  if (costs.unknownCount > 0) {
    const missingCost = state.days
      .map((day) => ({
        day,
        activity: day.activities.find(
          (activity) => activity.estimatedCost === null,
        ),
      }))
      .find((entry) => entry.activity);
    recommendations.push({
      id: "costs",
      label: `Set ${pluralize(costs.unknownCount, "stop cost")}`,
      detail:
        "Unknown costs are excluded from the calculated total. Enter 0 only for genuinely free stops.",
      target: {
        step: 1,
        dayId: missingCost?.day.id,
        activityId: missingCost?.activity?.id,
      },
    });
  } else if (comparison.tone === "over") {
    recommendations.push({
      id: "budget",
      label: "Review the budget gap",
      detail: `The calculated stop costs are ${comparison.text.toLowerCase()}`,
      target: { step: 0, fieldId: "studio-budget" },
    });
  }

  const unnamedDay = state.days.find(
    (day) => /^day\s*\d+$/i.test(day.title.trim()),
  );
  if (unnamedDay) {
    recommendations.push({
      id: "name-days",
      label: "Name the days, not just number them",
      detail: "A short theme such as “Temples and river light” makes a route easier to scan.",
      target: {
        step: 1,
        dayId: unnamedDay.id,
        fieldId: `studio-day-title-${unnamedDay.id}`,
      },
    });
  }

  if (state.description.trim().length < 80) {
    recommendations.push({
      id: "description",
      label: "Give travelers a little more context",
      detail:
        "Mention pace, who the route suits, and what makes it worth copying.",
      target: { step: 0, fieldId: "studio-description" },
    });
  }

  if (allStops.some((activity) => !activity.description.trim())) {
    const missingNote = state.days
      .map((day) => ({
        day,
        activity: day.activities.find(
          (activity) => !activity.description.trim(),
        ),
      }))
      .find((entry) => entry.activity);
    recommendations.push({
      id: "stop-notes",
      label: "Add practical notes to the quiet stops",
      detail:
        "A sentence about what happens there helps someone follow the route without guessing.",
      target: {
        step: 1,
        dayId: missingNote?.day.id,
        activityId: missingNote?.activity?.id,
      },
    });
  }

  return recommendations;
}
