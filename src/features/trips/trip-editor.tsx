"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ListTree,
  Loader2,
  Map as MapIcon,
  Save,
  StickyNote,
  Trash2,
  Wallet,
  WifiOff,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { ActivityStatus } from "@/lib/types";
import { formatCurrency, pluralize } from "@/lib/utils";
import { TripUseView } from "./workspace/trip-use-view";
import { TripHero } from "./workspace/trip-hero";
import { ItineraryTab } from "./workspace/itinerary-tab";
import { ItineraryMapPanel } from "./workspace/itinerary-map-panel";
import { TripSummary } from "./workspace/trip-summary";
import { MapTab } from "./workspace/map-tab";
import { BudgetTab } from "./workspace/budget-tab";
import { NotesTab } from "./workspace/notes-tab";
import { ActivityEditorSheet } from "./workspace/activity-editor-sheet";
import { DayEditorDialog } from "./workspace/day-editor-dialog";
import { EditTripDialog } from "./workspace/edit-trip-dialog";
import { SaveStatus, type SavePhase } from "./workspace/save-status";
import {
  blankDay,
  buildInitialDays,
  buildStops,
  getCostSummary,
  getProgress,
  isWorkspaceTab,
  renumberAutoDayTitles,
  serializeWorkspace,
  tripCover,
  uid,
  type ActivityState,
  type DayState,
  type WorkspaceTab,
  type WorkspaceTrip,
} from "./workspace/types";

type EditorState = {
  dayId: string;
  activity: ActivityState | null;
};

type ValidationResult = { message: string; dayId?: string } | null;

export function TripWorkspace({
  trip,
  initialTab,
}: {
  trip: WorkspaceTrip;
  initialTab: WorkspaceTab;
}) {
  const router = useRouter();
  const [title, setTitle] = useState(trip.title);
  const [startDate, setStartDate] = useState(trip.startDate ?? "");
  const [notes, setNotes] = useState(trip.itineraryData.notes ?? "");
  const [days, setDays] = useState<DayState[]>(() =>
    buildInitialDays(trip.itineraryData),
  );
  const [savedSignature, setSavedSignature] = useState(() =>
    serializeWorkspace({
      title: trip.title,
      startDate: trip.startDate ?? "",
      notes: trip.itineraryData.notes ?? "",
      days: buildInitialDays(trip.itineraryData),
    }),
  );
  const [tab, setTab] = useState<WorkspaceTab>(initialTab);
  const [selectedDayId, setSelectedDayId] = useState(
    () => days[0]?.id ?? "",
  );
  const [selectedActivityId, setSelectedActivityId] = useState<string | null>(
    () => days[0]?.activities[0]?.id ?? null,
  );
  const [editor, setEditor] = useState<EditorState | null>(null);
  const [dayEditorId, setDayEditorId] = useState<string | null>(null);
  const [dayDeleteId, setDayDeleteId] = useState<string | null>(null);
  const [editTripOpen, setEditTripOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deletePending, setDeletePending] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const [savePhase, setSavePhase] = useState<SavePhase>("idle");
  const [saveError, setSaveError] = useState("");
  const [editing, setEditing] = useState(false);
  const tabsRef = useRef<HTMLDivElement>(null);
  const saveLockRef = useRef(false);

  const currentSignature = useMemo(
    () =>
      serializeWorkspace({
        title,
        startDate,
        notes,
        days,
      }),
    [title, startDate, notes, days],
  );
  const dirty = currentSignature !== savedSignature;

  const selectedDay =
    days.find((day) => day.id === selectedDayId) ?? days[0] ?? null;
  const selectedDayIndex = selectedDay
    ? days.findIndex((day) => day.id === selectedDay.id)
    : 0;
  const activityCount = days.reduce(
    (total, day) => total + day.activities.length,
    0,
  );
  const progress = useMemo(() => getProgress(days), [days]);
  const costs = useMemo(() => getCostSummary(days), [days]);
  const stops = useMemo(
    () => buildStops(days, trip.destinations),
    [days, trip.destinations],
  );
  const cover = useMemo(
    () => tripCover(trip.sourceTemplate, stops),
    [trip.sourceTemplate, stops],
  );
  const selectedDayStops = useMemo(
    () => (selectedDay ? stops.filter((stop) => stop.dayId === selectedDay.id) : []),
    [stops, selectedDay],
  );
  const mappedCount = stops.filter((stop) => stop.mapped).length;
  const activityNoteCount = stops.filter(
    (stop) => stop.description.trim().length > 0,
  ).length;

  useEffect(() => {
    function onPopState() {
      const value = new URLSearchParams(window.location.search).get("tab");
      setTab(isWorkspaceTab(value) ? value : "itinerary");
    }
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    if (!dirty) return;
    function onBeforeUnload(event: BeforeUnloadEvent) {
      event.preventDefault();
      event.returnValue = "";
    }
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  function changeTab(next: WorkspaceTab, scrollToTabs = false) {
    if (next === tab && !scrollToTabs) return;
    setTab(next);

    const url = new URL(window.location.href);
    url.searchParams.set("tab", next);
    window.history.pushState(
      { ...(window.history.state as Record<string, unknown> | null), tab: next },
      "",
      url,
    );

    const anchor = tabsRef.current;
    if (!anchor) return;
    const rect = anchor.getBoundingClientRect();
    if (scrollToTabs || rect.top < 0) {
      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      window.scrollTo({
        top: window.scrollY + rect.top - 84,
        behavior: reduced ? "auto" : "smooth",
      });
    }
  }

  function validate(
    nextTitle: string,
    nextStartDate: string,
  ): ValidationResult {
    if (nextTitle.trim().length < 2) {
      return { message: "Give the trip a name of at least 2 characters." };
    }
    if (nextTitle.trim().length > 140) {
      return { message: "Keep the trip name under 140 characters." };
    }
    if (
      nextStartDate &&
      !/^\d{4}-\d{2}-\d{2}$/.test(nextStartDate)
    ) {
      return { message: "Choose a valid start date." };
    }
    if (notes.trim().length > 6000) {
      return { message: "Trip notes must stay under 6000 characters." };
    }
    if (days.length === 0) {
      return { message: "A trip needs at least one day." };
    }
    if (days.length > 30) {
      return { message: "A trip can have at most 30 days." };
    }

    for (let dayIndex = 0; dayIndex < days.length; dayIndex += 1) {
      const day = days[dayIndex];
      if (day.title.trim().length < 2) {
        return {
          message: `Day ${dayIndex + 1} needs a title of at least 2 characters.`,
          dayId: day.id,
        };
      }
      if (day.description.trim().length > 1000) {
        return {
          message: `The note for Day ${dayIndex + 1} is too long.`,
          dayId: day.id,
        };
      }
      if (day.activities.length === 0) {
        return {
          message: `Day ${dayIndex + 1} needs at least one stop before saving.`,
          dayId: day.id,
        };
      }
      if (day.activities.length > 30) {
        return {
          message: `Day ${dayIndex + 1} can have at most 30 stops.`,
          dayId: day.id,
        };
      }
      for (
        let activityIndex = 0;
        activityIndex < day.activities.length;
        activityIndex += 1
      ) {
        const activity = day.activities[activityIndex];
        if (activity.title.trim().length < 2) {
          return {
            message: `Day ${dayIndex + 1}, stop ${activityIndex + 1} needs a title.`,
            dayId: day.id,
          };
        }
        if (activity.location.trim().length < 2) {
          return {
            message: `Day ${dayIndex + 1}, stop ${activityIndex + 1} needs a location.`,
            dayId: day.id,
          };
        }
        if (
          !/^([01]\d|2[0-3]):[0-5]\d$/.test(activity.startTime) ||
          !/^([01]\d|2[0-3]):[0-5]\d$/.test(activity.endTime)
        ) {
          return {
            message: `Day ${dayIndex + 1}, stop ${activityIndex + 1} has an invalid time.`,
            dayId: day.id,
          };
        }
        if (
          !Number.isFinite(activity.estimatedCost) ||
          activity.estimatedCost < 0
        ) {
          return {
            message: `Day ${dayIndex + 1}, stop ${activityIndex + 1} needs a valid cost.`,
            dayId: day.id,
          };
        }
      }
    }
    return null;
  }

  async function save(overrides?: {
    title?: string;
    startDate?: string;
    quiet?: boolean;
    days?: DayState[];
  }): Promise<boolean> {
    if (saveLockRef.current) return false;

    const effectiveTitle = overrides?.title ?? title;
    const effectiveStartDate = overrides?.startDate ?? startDate;
    const effectiveDays = overrides?.days ?? days;
    const validation = validate(effectiveTitle, effectiveStartDate);
    if (validation) {
      setSavePhase("error");
      setSaveError(validation.message);
      if (validation.dayId) {
        setSelectedDayId(validation.dayId);
        const day = days.find((item) => item.id === validation.dayId);
        setSelectedActivityId(day?.activities[0]?.id ?? null);
        changeTab("itinerary", true);
      }
      toast.error(validation.message);
      return false;
    }

    const payloadSignature = serializeWorkspace({
      title: effectiveTitle,
      startDate: effectiveStartDate,
      notes,
      days: effectiveDays,
    });

    saveLockRef.current = true;
    setSavePhase("saving");
    setSaveError("");

    try {
      const response = await fetch(`/api/trips/${trip.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: effectiveTitle.trim(),
          startDate: effectiveStartDate || null,
          notes,
          days: effectiveDays.map((day, dayIndex) => ({
            title: day.title,
            description: day.description,
            dayNumber: dayIndex + 1,
            activities: day.activities.map((activity, activityIndex) => ({
              title: activity.title,
              activityType: activity.activityType,
              startTime: activity.startTime,
              endTime: activity.endTime,
              location: activity.location,
              destinationId: activity.destinationId || null,
              description: activity.description,
              estimatedCost: Number(activity.estimatedCost) || 0,
              costUnknown: Boolean(activity.costUnknown),
              sortOrder: activityIndex,
              status: activity.status,
              sourceActivityId: activity.sourceActivityId,
              mapUrl: activity.mapUrl,
              coverImageUrl: activity.coverImageUrl,
              galleryUrls: activity.galleryUrls,
              timeLabel: activity.timeLabel,
            })),
          })),
        }),
      });

      if (response.status === 401) {
        router.push("/sign-in");
        return false;
      }

      const data = (await response.json().catch(() => null)) as {
        error?: string;
        issues?: Array<{ path: string; message: string }>;
      } | null;

      if (!response.ok) {
        const message =
          data?.issues?.[0]?.message ??
          data?.error ??
          "Could not save this trip.";
        setSavePhase("error");
        setSaveError(message);
        toast.error(message);
        return false;
      }

      setSavedSignature(payloadSignature);
      setSavePhase("idle");
      setSaveError("");
      if (!overrides?.quiet) toast.success("Trip saved.");
      return true;
    } catch {
      setSavePhase("error");
      setSaveError("Network error. Try again.");
      toast.error("Network error. Try again.");
      return false;
    } finally {
      saveLockRef.current = false;
    }
  }

  async function saveDetails(nextTitle: string, nextStartDate: string) {
    const ok = await save({ title: nextTitle, startDate: nextStartDate });
    if (ok) {
      setTitle(nextTitle);
      setStartDate(nextStartDate);
    }
    return ok;
  }

  async function deleteTrip() {
    setDeletePending(true);
    setDeleteError("");
    try {
      const response = await fetch(`/api/trips/${trip.id}`, {
        method: "DELETE",
      });
      if (response.status === 401) {
        router.push("/sign-in");
        return;
      }
      if (!response.ok) {
        const message =
          response.status === 404
            ? "This trip could not be found."
            : "Could not delete this trip.";
        setDeleteError(message);
        toast.error(message);
        return;
      }
      toast.success("Trip deleted.");
      window.dispatchEvent(new Event("tosder:trips-changed"));
      router.push("/my-trips");
      router.refresh();
    } catch {
      setDeleteError("Network error. Try again.");
      toast.error("Network error. Try again.");
    } finally {
      setDeletePending(false);
    }
  }

  function selectDay(dayId: string) {
    const day = days.find((item) => item.id === dayId);
    if (!day) return;
    setSelectedDayId(day.id);
    if (!day.activities.some((activity) => activity.id === selectedActivityId)) {
      setSelectedActivityId(day.activities[0]?.id ?? null);
    }
  }

  function selectActivity(activityId: string | null) {
    if (!activityId) {
      setSelectedActivityId(null);
      return;
    }
    const day = days.find((item) =>
      item.activities.some((activity) => activity.id === activityId),
    );
    if (day) setSelectedDayId(day.id);
    setSelectedActivityId(activityId);
  }

  function addDay() {
    if (days.length >= 30) {
      toast.error("A trip can have at most 30 days.");
      return;
    }
    const day = blankDay(days.length + 1);
    setDays((current) => [...current, day]);
    setSelectedDayId(day.id);
    setSelectedActivityId(null);
    toast.success("Day added. Add its first stop.");
  }

  function moveDay(dayId: string, direction: -1 | 1) {
    setDays((current) => {
      const index = current.findIndex((day) => day.id === dayId);
      const target = index + direction;
      if (index < 0 || target < 0 || target >= current.length) return current;
      const next = [...current];
      [next[index], next[target]] = [next[target], next[index]];
      return renumberAutoDayTitles(next);
    });
  }

  function duplicateDay(dayId: string) {
    if (days.length >= 30) {
      toast.error("A trip can have at most 30 days.");
      return;
    }
    const index = days.findIndex((day) => day.id === dayId);
    if (index < 0) return;
    const source = days[index];
    const copy: DayState = {
      id: uid(),
      title: `${source.title} (copy)`.slice(0, 160),
      description: source.description,
      activities: source.activities.map((activity) => ({
        ...activity,
        id: uid(),
        status: "planned",
        sourceActivityId: null,
      })),
    };
    const next = [...days];
    next.splice(index + 1, 0, copy);
    setDays(renumberAutoDayTitles(next));
    setSelectedDayId(copy.id);
    setSelectedActivityId(copy.activities[0]?.id ?? null);
    toast.success("Day duplicated.");
  }

  function removeDay(dayId: string) {
    if (days.length === 1) {
      toast.error("A trip needs at least one day.");
      setDayDeleteId(null);
      return;
    }
    const index = days.findIndex((day) => day.id === dayId);
    if (index < 0) {
      setDayDeleteId(null);
      return;
    }
    const next = renumberAutoDayTitles(
      days.filter((day) => day.id !== dayId),
    );
    setDays(next);
    if (selectedDayId === dayId) {
      const nextIndex = Math.min(index, next.length - 1);
      const nextDay = next[nextIndex];
      setSelectedDayId(nextDay.id);
      setSelectedActivityId(nextDay.activities[0]?.id ?? null);
    }
    setDayEditorId(null);
    setDayDeleteId(null);
    toast.success("Day removed.");
  }

  function requestRemoveDay(dayId: string) {
    const day = days.find((item) => item.id === dayId);
    if (!day) return;
    if (days.length === 1) {
      toast.error("A trip needs at least one day.");
      return;
    }
    if (day.activities.length > 0) {
      setDayEditorId(null);
      setDayDeleteId(dayId);
      return;
    }
    removeDay(dayId);
  }

  function openAddActivity(dayId = selectedDay?.id) {
    if (!dayId) return;
    const day = days.find((item) => item.id === dayId);
    if (!day) return;
    if (day.activities.length >= 30) {
      toast.error("This day already has 30 stops.");
      return;
    }
    setEditor({ dayId, activity: null });
  }

  function openEditActivity(activityId: string) {
    for (const day of days) {
      const activity = day.activities.find((item) => item.id === activityId);
      if (!activity) continue;
      setSelectedDayId(day.id);
      setSelectedActivityId(activity.id);
      setEditor({ dayId: day.id, activity });
      return;
    }
  }

  function saveActivity(activity: ActivityState) {
    if (!editor) return;
    setDays((current) =>
      current.map((day) => {
        if (day.id !== editor.dayId) return day;
        const exists = day.activities.some((item) => item.id === activity.id);
        return {
          ...day,
          activities: exists
            ? day.activities.map((item) =>
                item.id === activity.id ? activity : item,
              )
            : [...day.activities, activity],
        };
      }),
    );
    setSelectedDayId(editor.dayId);
    setSelectedActivityId(activity.id);
    setEditor(null);
  }

  function setActivityStatus(activityId: string, status: ActivityStatus) {
    const next = days.map((day) => ({
      ...day,
      activities: day.activities.map((activity) =>
        activity.id === activityId ? { ...activity, status } : activity,
      ),
    }));
    setDays(next);
    void save({ quiet: true, days: next });
  }

  function toggleComplete(activityId: string) {
    setDays((current) =>
      current.map((day) => ({
        ...day,
        activities: day.activities.map((activity) =>
          activity.id === activityId
            ? {
                ...activity,
                status:
                  activity.status === "completed" ? "planned" : "completed",
              }
            : activity,
        ),
      })),
    );
  }

  function duplicateActivity(activityId: string) {
    const dayIndex = days.findIndex((day) =>
      day.activities.some((activity) => activity.id === activityId),
    );
    if (dayIndex < 0) return;
    const day = days[dayIndex];
    if (day.activities.length >= 30) {
      toast.error("This day already has 30 stops.");
      return;
    }
    const index = day.activities.findIndex(
      (activity) => activity.id === activityId,
    );
    const source = day.activities[index];
    const copy: ActivityState = {
      ...source,
      id: uid(),
      title: `${source.title} (copy)`.slice(0, 160),
      status: "planned",
      sourceActivityId: null,
    };
    setDays((current) =>
      current.map((item) => {
        if (item.id !== day.id) return item;
        const next = [...item.activities];
        next.splice(index + 1, 0, copy);
        return { ...item, activities: next };
      }),
    );
    setSelectedDayId(day.id);
    setSelectedActivityId(copy.id);
    toast.success("Stop duplicated.");
  }

  function moveActivity(activityId: string, direction: -1 | 1) {
    setDays((current) =>
      current.map((day) => {
        const index = day.activities.findIndex(
          (activity) => activity.id === activityId,
        );
        const target = index + direction;
        if (index < 0 || target < 0 || target >= day.activities.length) {
          return day;
        }
        const next = [...day.activities];
        [next[index], next[target]] = [next[target], next[index]];
        return { ...day, activities: next };
      }),
    );
  }

  function moveActivityToDay(activityId: string, targetDayId: string) {
    const sourceDay = days.find((day) =>
      day.activities.some((activity) => activity.id === activityId),
    );
    if (!sourceDay || sourceDay.id === targetDayId) return;
    if (sourceDay.activities.length === 1) {
      toast.error(
        "A day needs at least one stop. Duplicate the stop instead of moving the last one.",
      );
      return;
    }
    const targetDay = days.find((day) => day.id === targetDayId);
    if (!targetDay) return;
    if (targetDay.activities.length >= 30) {
      toast.error("That day already has 30 stops.");
      return;
    }
    const moved = sourceDay.activities.find(
      (activity) => activity.id === activityId,
    );
    if (!moved) return;
    setDays((current) =>
      current.map((day) => {
        if (day.id === sourceDay.id) {
          return {
            ...day,
            activities: day.activities.filter(
              (activity) => activity.id !== activityId,
            ),
          };
        }
        if (day.id === targetDayId) {
          return { ...day, activities: [...day.activities, moved] };
        }
        return day;
      }),
    );
    setSelectedDayId(targetDayId);
    setSelectedActivityId(activityId);
    toast.success(`Moved to ${targetDay.title}.`);
  }

  function removeActivity(activityId: string) {
    const day = days.find((item) =>
      item.activities.some((activity) => activity.id === activityId),
    );
    if (!day) return;
    if (day.activities.length === 1) {
      toast.error(
        "A day needs at least one stop. Remove the day instead of its last stop.",
      );
      return;
    }
    const index = day.activities.findIndex(
      (activity) => activity.id === activityId,
    );
    const nextActivities = day.activities.filter(
      (activity) => activity.id !== activityId,
    );
    setDays((current) =>
      current.map((item) =>
        item.id === day.id
          ? { ...item, activities: nextActivities }
          : item,
      ),
    );
    if (selectedActivityId === activityId) {
      const fallback =
        nextActivities[Math.min(index, nextActivities.length - 1)] ??
        nextActivities[0];
      setSelectedActivityId(fallback?.id ?? null);
    }
    toast.success("Stop removed.");
  }

  function openActivityFromNotes(dayId: string, activityId: string) {
    setSelectedDayId(dayId);
    setSelectedActivityId(activityId);
    changeTab("itinerary", true);
  }

  const dayEditor = dayEditorId
    ? days.find((day) => day.id === dayEditorId) ?? null
    : null;
  const dayEditorIndex = dayEditor
    ? days.findIndex((day) => day.id === dayEditor.id)
    : 0;
  const dayDeleteTarget = dayDeleteId
    ? days.find((day) => day.id === dayDeleteId) ?? null
    : null;
  const dayDeleteIndex = dayDeleteTarget
    ? days.findIndex((day) => day.id === dayDeleteTarget.id)
    : 0;

  const editorDay = editor
    ? days.find((day) => day.id === editor.dayId) ?? null
    : null;
  const editorDayIndex = editorDay
    ? days.findIndex((day) => day.id === editorDay.id)
    : 0;

  return (
    <div data-trip-workspace className={editing ? "pb-28 lg:pb-6" : "pb-8 lg:pb-6"}>
      <div className={editing ? "hidden" : "lg:hidden"}>
        <TripUseView
          title={title}
          days={days.map((day) => ({ id: day.id, title: day.title }))}
          stops={stops}
          onStatus={setActivityStatus}
          onEdit={() => setEditing(true)}
        />
      </div>
      <div className={editing ? undefined : "hidden lg:block"}>
      <style>{`
        @media (max-width: 1023px) {
          body:has([data-trip-workspace]) [aria-label="Back to top"] {
            bottom: calc(5.5rem + env(safe-area-inset-bottom)) !important;
          }
        }
      `}</style>
      <TripHero
        title={title}
        sourceTemplate={trip.sourceTemplate}
        cover={cover}
        startDate={startDate || null}
        dayCount={days.length}
        activityCount={activityCount}
        progress={progress}
        costs={costs}
        onEdit={() => {
          setSaveError("");
          setSavePhase("idle");
          setEditTripOpen(true);
        }}
        onDelete={() => {
          setDeleteError("");
          setDeleteOpen(true);
        }}
        onOpenBudget={() => changeTab("budget", true)}
      />

      <div ref={tabsRef} className="mt-5 scroll-mt-24">
        <Tabs
          value={tab}
          onValueChange={(value) => {
            if (isWorkspaceTab(value)) changeTab(value);
          }}
          className="gap-0"
        >
          <div className="border-b border-border">
            <TabsList
              variant="line"
              aria-label="Trip workspace sections"
              className="!h-auto w-full justify-start gap-0 overflow-x-auto overflow-y-hidden rounded-none bg-transparent p-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              <TabsTrigger
                value="itinerary"
                className="!h-12 shrink-0 rounded-none px-3.5 text-[0.8rem] font-semibold text-muted-foreground data-active:border-b-2 data-active:border-b-travel data-active:text-foreground sm:px-4"
              >
                <ListTree aria-hidden className="size-4" />
                Itinerary
                <span className="nums rounded bg-muted px-1.5 py-0.5 text-[0.56rem] font-semibold text-muted-foreground">
                  {activityCount}
                </span>
              </TabsTrigger>
              <TabsTrigger
                value="map"
                className="!h-12 shrink-0 rounded-none px-3.5 text-[0.8rem] font-semibold text-muted-foreground data-active:border-b-2 data-active:border-b-travel data-active:text-foreground sm:px-4"
              >
                <MapIcon aria-hidden className="size-4" />
                Map
                <span className="nums rounded bg-muted px-1.5 py-0.5 text-[0.56rem] font-semibold text-muted-foreground">
                  {mappedCount}
                </span>
              </TabsTrigger>
              <TabsTrigger
                value="budget"
                className="!h-12 shrink-0 rounded-none px-3.5 text-[0.8rem] font-semibold text-muted-foreground data-active:border-b-2 data-active:border-b-travel data-active:text-foreground sm:px-4"
              >
                <Wallet aria-hidden className="size-4" />
                Budget
              </TabsTrigger>
              <TabsTrigger
                value="notes"
                className="!h-12 shrink-0 rounded-none px-3.5 text-[0.8rem] font-semibold text-muted-foreground data-active:border-b-2 data-active:border-b-travel data-active:text-foreground sm:px-4"
              >
                <StickyNote aria-hidden className="size-4" />
                Notes
                {activityNoteCount > 0 && (
                  <span className="nums rounded bg-muted px-1.5 py-0.5 text-[0.56rem] font-semibold text-muted-foreground">
                    {activityNoteCount}
                  </span>
                )}
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="itinerary" className="mt-5 outline-none data-ending-style:hidden">
            {tab === "itinerary" &&
              (selectedDay ? (
              <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_300px] xl:grid-cols-[43fr_33fr_24fr]">
                <ItineraryTab
                  days={days}
                  selectedDay={selectedDay}
                  selectedDayIndex={selectedDayIndex}
                  selectedActivityId={selectedActivityId}
                  destinations={trip.destinations}
                  startDate={startDate || null}
                  onSelectDay={selectDay}
                  onSelectActivity={selectActivity}
                  onAddActivity={() => openAddActivity()}
                  onEditActivity={openEditActivity}
                  onToggleComplete={toggleComplete}
                  onDuplicate={duplicateActivity}
                  onMoveActivity={moveActivity}
                  onMoveActivityToDay={moveActivityToDay}
                  onRemoveActivity={removeActivity}
                  onAddDay={addDay}
                  onEditDay={() => setDayEditorId(selectedDay.id)}
                  onDuplicateDay={() => duplicateDay(selectedDay.id)}
                  onMoveDay={(direction) => moveDay(selectedDay.id, direction)}
                  onRemoveDay={() => requestRemoveDay(selectedDay.id)}
                  onOpenMap={() => changeTab("map", true)}
                />

                <div className="min-w-0 self-start lg:col-start-1 lg:row-start-2 xl:sticky xl:top-24 xl:col-start-2 xl:row-start-1">
                  <ItineraryMapPanel
                    day={selectedDay}
                    dayIndex={selectedDayIndex}
                    stops={selectedDayStops}
                    selectedActivityId={selectedActivityId}
                    onSelectActivity={selectActivity}
                    onEditActivity={openEditActivity}
                    onOpenMap={() => changeTab("map", true)}
                    startDate={startDate || null}
                  />
                </div>

                <div className="min-w-0 self-start lg:col-start-2 lg:row-span-2 lg:row-start-1 xl:sticky xl:top-24 xl:col-start-3 xl:row-span-1 xl:row-start-1">
                  <TripSummary
                    dayCount={days.length}
                    activityCount={activityCount}
                    progress={progress}
                    costs={costs}
                    startDate={startDate || null}
                    sourceTemplate={trip.sourceTemplate}
                    stops={stops}
                    dirty={dirty}
                    phase={savePhase}
                    saveError={saveError}
                    onSave={() => void save()}
                  />
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-border bg-card p-6 text-center">
                <p className="text-sm font-semibold text-foreground">
                  This trip has no days yet.
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Add a day to begin building the itinerary.
                </p>
                <Button
                  type="button"
                  variant="lime"
                  onClick={addDay}
                  className="mt-3 h-10 rounded-xl font-bold"
                >
                  Add the first day
                </Button>
              </div>
            ))}
          </TabsContent>

          <TabsContent value="map" className="mt-5 outline-none data-ending-style:hidden">
            {tab === "map" && (
              <MapTab
                days={days}
                destinations={trip.destinations}
                selectedActivityId={selectedActivityId}
                onSelectActivity={selectActivity}
                onEditActivity={openEditActivity}
                onOpenItinerary={() => changeTab("itinerary", true)}
                startDate={startDate || null}
              />
            )}
          </TabsContent>

          <TabsContent value="budget" className="mt-5 outline-none data-ending-style:hidden">
            {tab === "budget" && (
              <BudgetTab
                days={days}
                destinations={trip.destinations}
                onOpenItinerary={() => changeTab("itinerary", true)}
              />
            )}
          </TabsContent>

          <TabsContent value="notes" className="mt-5 outline-none data-ending-style:hidden">
            {tab === "notes" && (
              <NotesTab
                notes={notes}
                onNotesChange={setNotes}
                days={days}
                destinations={trip.destinations}
                onOpenActivity={openActivityFromNotes}
                dirty={dirty}
                phase={savePhase}
                saveError={saveError}
                onSave={() => void save()}
              />
            )}
          </TabsContent>
        </Tabs>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 px-3 pb-[calc(0.7rem+env(safe-area-inset-bottom))] pt-2.5 shadow-[0_-18px_40px_-30px_rgba(24,37,29,.45)] backdrop-blur-lg lg:hidden">
        <button type="button" onClick={() => setEditing(false)} className="mb-2 text-xs font-semibold text-muted-foreground">
          Done editing
        </button>
        <div className="mx-auto flex max-w-lg items-center gap-2.5">
          <div className="min-w-0 flex-1">
            <SaveStatus dirty={dirty} phase={savePhase} />
            <p className="mt-0.5 truncate text-[0.6rem] text-muted-foreground">
              {pluralize(days.length, "day")} ·{" "}
              {formatCurrency(costs.total)} estimated
            </p>
            {savePhase === "error" && saveError && (
              <p className="mt-0.5 flex items-center gap-1 truncate text-[0.58rem] text-destructive">
                <WifiOff aria-hidden className="size-2.5 shrink-0" />
                <span className="truncate">{saveError}</span>
              </p>
            )}
          </div>
          <Button
            type="button"
            variant="lime"
            onClick={() => void save()}
            disabled={!dirty || savePhase === "saving"}
            className="h-11 min-w-[9.5rem] rounded-xl px-4 text-xs font-bold text-forest"
          >
            {savePhase === "saving" ? (
              <Loader2 aria-hidden className="size-4 animate-spin" />
            ) : (
              <Save aria-hidden className="size-4" />
            )}
            Save changes
          </Button>
        </div>
      </div>

      {editor && editorDay && (
        <ActivityEditorSheet
          key={editor.activity?.id ?? `new-${editor.dayId}`}
          day={editorDay}
          dayIndex={editorDayIndex}
          activity={editor.activity}
          destinations={trip.destinations}
          onClose={() => setEditor(null)}
          onSave={saveActivity}
        />
      )}

      {dayEditor && (
        <DayEditorDialog
          key={dayEditor.id}
          day={dayEditor}
          dayIndex={dayEditorIndex}
          dayCount={days.length}
          onClose={() => setDayEditorId(null)}
          onSave={(patch) => {
            setDays((current) =>
              current.map((day) =>
                day.id === dayEditor.id ? { ...day, ...patch } : day,
              ),
            );
            setDayEditorId(null);
          }}
          onMove={(direction) => moveDay(dayEditor.id, direction)}
          onDeleteRequest={() => requestRemoveDay(dayEditor.id)}
        />
      )}

      {editTripOpen && (
        <EditTripDialog
          title={title}
          startDate={startDate}
          sourceTitle={trip.sourceTemplate?.title ?? null}
          saveError={saveError}
          onClose={() => setEditTripOpen(false)}
          onSave={saveDetails}
          onDelete={() => {
            setEditTripOpen(false);
            setDeleteError("");
            setDeleteOpen(true);
          }}
        />
      )}

      <AlertDialog
        open={deleteOpen}
        onOpenChange={(open) => {
          if (!open && !deletePending) setDeleteOpen(false);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete “{title}”?</AlertDialogTitle>
            <AlertDialogDescription>
              This removes your private copy, its notes, and its estimated costs.
              The original template and creator rankings stay exactly as they are.
              This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          {deleteError && (
            <p
              role="alert"
              className="rounded-lg border border-destructive/25 bg-destructive/10 px-3 py-2 text-xs text-destructive"
            >
              {deleteError}
            </p>
          )}
          <AlertDialogFooter>
            <AlertDialogCancel
              disabled={deletePending}
              className="h-9 rounded-lg"
            >
              Cancel
            </AlertDialogCancel>
            <Button
              type="button"
              variant="destructive"
              disabled={deletePending}
              onClick={() => void deleteTrip()}
              className="h-9 rounded-lg"
            >
              {deletePending ? (
                <Loader2 aria-hidden className="size-4 animate-spin" />
              ) : (
                <Trash2 aria-hidden className="size-4" />
              )}
              Delete trip
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={Boolean(dayDeleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDayDeleteId(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Remove Day {dayDeleteIndex + 1}?
            </AlertDialogTitle>
            <AlertDialogDescription>
              {dayDeleteTarget
                ? `“${dayDeleteTarget.title}” has ${pluralize(
                    dayDeleteTarget.activities.length,
                    "stop",
                  )}. Removing the day also removes those stops. The rest of the trip stays.`
                : "This day will be removed."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="h-9 rounded-lg">
              Cancel
            </AlertDialogCancel>
            <Button
              type="button"
              variant="destructive"
              className="h-9 rounded-lg"
              onClick={() => {
                if (dayDeleteTarget) removeDay(dayDeleteTarget.id);
              }}
            >
              <Trash2 aria-hidden className="size-4" />
              Remove day
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      </div>
    </div>
  );
}
