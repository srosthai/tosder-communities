"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronLeft,
  Circle,
  ExternalLink,
  Loader2,
  Save,
  Send,
  TriangleAlert,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import type { TemplateEditData } from "@/db/queries";
import { cn } from "@/lib/utils";
import { ActivitySheet } from "./studio/activity-sheet";
import { StepBasics } from "./studio/step-basics";
import { StepGallery } from "./studio/step-gallery";
import { StepProgress } from "./studio/step-progress";
import { StepReview } from "./studio/step-review";
import { StepRoute } from "./studio/step-route";
import { StudioSidebar } from "./studio/sidebar";
import { StudioSuccess } from "./studio/success";
import {
  activityCount,
  blankActivity,
  blankDay,
  buildBlockingIssues,
  buildRecommendations,
  buildStudioGallery,
  cloneActivity,
  cloneDay,
  createInitialState,
  issuePathLabel,
  moveItem,
  sanitizeRecoveredState,
  uid,
  validateBasicsStep,
  validateCoverStep,
  validateRouteStep,
  type ActivityState,
  type BuilderState,
  type CreatorInfo,
  type DayState,
  type DestinationOption,
  type IssueTarget,
  type StudioIssue,
  type StudioStep,
} from "./studio/types";

type PendingAction = "draft" | "published" | "delete" | null;

type ServerIssue = { path: string; message: string };

type RecoverySnapshot = {
  savedAt: string;
  state: BuilderState;
};

function renumberAutoDayTitles(days: DayState[]): DayState[] {
  return days.map((day, index) =>
    /^day\s*\d+$/i.test(day.title.trim())
      ? { ...day, title: `Day ${index + 1}` }
      : day,
  );
}

function serverTarget(path: string, days: DayState[]): IssueTarget {
  const parts = path.split(".");
  if (parts[0] === "days") {
    const day = days[Number(parts[1])];
    if (parts[2] === "activities" && parts[3] !== undefined) {
      const activity = day?.activities[Number(parts[3])];
      const field = parts[4];
      return {
        step: 1,
        dayId: day?.id,
        activityId: activity?.id,
        fieldId:
          field === "location"
            ? "studio-activity-location"
            : field === "startTime"
              ? "studio-activity-start"
              : field === "endTime"
                ? "studio-activity-end"
                : field === "estimatedCost"
                  ? "studio-activity-cost"
                  : field === "description"
                    ? "studio-activity-description"
                    : "studio-activity-title",
      };
    }
    return {
      step: 1,
      dayId: day?.id,
      fieldId: day ? `studio-day-title-${day.id}` : "studio-add-activity",
    };
  }

  const fieldMap: Record<string, string> = {
    title: "studio-title",
    description: "studio-description",
    province: "studio-province",
    category: "studio-category",
    coverImageUrl: "studio-cover",
    estimatedBudget: "studio-budget",
  };
  return {
    step: 0,
    fieldId: fieldMap[path] ?? "studio-title",
  };
}

function formatSavedAt(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "an unknown time";
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function scrollToStudio() {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.getElementById("trip-studio-top")?.scrollIntoView({
    behavior: reduced ? "auto" : "smooth",
    block: "start",
  });
}

function focusField(id?: string) {
  if (!id) return;
  window.setTimeout(() => {
    const element = document.getElementById(id);
    const details = element?.closest("details");
    if (details && !details.open) details.open = true;
    element?.focus({ preventScroll: true });
    element?.scrollIntoView({
      block: "center",
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
    });
  }, 140);
}

function isRecoverable(value: unknown): value is BuilderState {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<BuilderState>;
  return (
    typeof candidate.title === "string" &&
    typeof candidate.description === "string" &&
    typeof candidate.province === "string" &&
    typeof candidate.coverImageUrl === "string" &&
    Array.isArray(candidate.days) &&
    candidate.days.length > 0 &&
    candidate.days.every(
      (day) =>
        Boolean(day) &&
        typeof day.title === "string" &&
        Array.isArray(day.activities) &&
        day.activities.every(
          (activity) =>
            Boolean(activity) &&
            typeof activity.id === "string" &&
            typeof activity.title === "string",
        ),
    )
  );
}

export function TemplateBuilder({
  mode,
  initialData,
  provinces,
  destinations,
  creator,
  official = false,
}: {
  mode: "create" | "edit";
  initialData?: TemplateEditData | null;
  provinces: string[];
  destinations: DestinationOption[];
  creator: CreatorInfo;
  official?: boolean;
}) {
  const router = useRouter();
  const [state, setState] = useState<BuilderState>(() => createInitialState(initialData));
  const [selectedDayId, setSelectedDayId] = useState(
    () => initialData?.days[0]?.id ?? state.days[0].id,
  );
  const [step, setStep] = useState<StudioStep>(0);
  const [maxStep, setMaxStep] = useState<StudioStep>(mode === "edit" ? 3 : 0);
  const [pending, setPending] = useState<PendingAction>(null);
  const [serverError, setServerError] = useState("");
  const [serverIssues, setServerIssues] = useState<ServerIssue[]>([]);
  const [issues, setIssues] = useState<StudioIssue[]>([]);
  const [dirty, setDirty] = useState(false);
  const [lastSave, setLastSave] = useState<"draft" | "published" | null>(null);
  const [saveFailed, setSaveFailed] = useState(false);
  const [record, setRecord] = useState<{ id: string; slug: string } | null>(
    initialData ? { id: initialData.id, slug: initialData.slug } : null,
  );
  const [editor, setEditor] = useState<{
    key: string;
    dayId: string;
    activityId?: string;
    initial: ActivityState;
  } | null>(null);
  const [published, setPublished] = useState<{
    slug?: string;
    title: string;
    dayCount: number;
    activityCount: number;
  } | null>(null);
  const [recovery, setRecovery] = useState<RecoverySnapshot | null>(null);
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  const recoveryChecked = useRef(false);
  const actionLock = useRef(false);

  const storageKey = `tosder-trip-studio-v1:${
    creator.id ?? "anonymous"
  }:${record?.id ?? initialData?.id ?? "new"}`;
  const gallery = useMemo(
    () => buildStudioGallery(state, destinations),
    [state, destinations],
  );
  const blocking = useMemo(() => buildBlockingIssues(state), [state]);
  const recommendations = useMemo(
    () => buildRecommendations(state, destinations, gallery),
    [state, destinations, gallery],
  );

  useEffect(() => {
    if (!dirty || published) return;
    function onBeforeUnload(event: BeforeUnloadEvent) {
      event.preventDefault();
      event.returnValue = "";
    }
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty, published]);

  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;
    const vv = viewport;
    function updateKeyboardState() {
      setKeyboardOpen(window.innerHeight - vv.height > 140);
    }
    vv.addEventListener("resize", updateKeyboardState);
    return () => vv.removeEventListener("resize", updateKeyboardState);
  }, []);

  useEffect(() => {
    if (recoveryChecked.current) return;
    recoveryChecked.current = true;
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Partial<RecoverySnapshot>;
      if (!parsed.state || !isRecoverable(parsed.state)) return;
      const current = createInitialState(initialData);
      if (JSON.stringify(parsed.state) === JSON.stringify(current)) {
        window.localStorage.removeItem(storageKey);
        return;
      }
      const timeout = window.setTimeout(() => {
        setRecovery({
          savedAt:
            typeof parsed.savedAt === "string"
              ? parsed.savedAt
              : new Date().toISOString(),
          state: sanitizeRecoveredState(parsed.state as BuilderState),
        });
      }, 0);
      return () => window.clearTimeout(timeout);
    } catch {
      // A corrupt local snapshot should never block the editor.
    }
  }, [initialData, storageKey]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!dirty) {
      try {
        window.localStorage.removeItem(storageKey);
      } catch {
        // Storage can be unavailable in private contexts.
      }
      return;
    }

    const timeout = window.setTimeout(() => {
      try {
        window.localStorage.setItem(
          storageKey,
          JSON.stringify({
            savedAt: new Date().toISOString(),
            state,
          } satisfies RecoverySnapshot),
        );
      } catch {
        // Recovery is best-effort; the server save is still the source of truth.
      }
    }, 700);

    return () => window.clearTimeout(timeout);
  }, [dirty, state, storageKey]);

  function markDirty() {
    setDirty(true);
    setLastSave(null);
    setSaveFailed(false);
    setServerError("");
    setServerIssues([]);
    setIssues([]);
  }

  function update(patch: Partial<BuilderState>) {
    setState((current) => ({ ...current, ...patch }));
    markDirty();
  }

  function updateDay(dayId: string, patch: Partial<DayState>) {
    setState((current) => ({
      ...current,
      days: current.days.map((day) =>
        day.id === dayId ? { ...day, ...patch } : day,
      ),
    }));
    markDirty();
  }

  function addDay() {
    if (state.days.length >= 14) {
      toast.error("A template can have up to 14 days.");
      return;
    }
    const next = blankDay(state.days.length + 1);
    setState((current) => ({
      ...current,
      days: renumberAutoDayTitles([...current.days, next]),
    }));
    setSelectedDayId(next.id);
    markDirty();
  }

  function duplicateDay(dayId: string) {
    if (state.days.length >= 14) {
      toast.error("A template can have up to 14 days.");
      return;
    }
    const index = state.days.findIndex((day) => day.id === dayId);
    const day = state.days[index];
    if (!day) return;
    const copy = cloneDay(day, index + 2);
    const nextDays = [...state.days];
    nextDays.splice(index + 1, 0, copy);
    setState((current) => ({
      ...current,
      days: renumberAutoDayTitles(nextDays),
    }));
    setSelectedDayId(copy.id);
    markDirty();
    toast.success("Day duplicated.");
  }

  function removeDay(dayId: string) {
    if (state.days.length === 1) {
      toast.error("A route needs at least one day.");
      return;
    }
    const index = state.days.findIndex((day) => day.id === dayId);
    const nextDays = state.days.filter((day) => day.id !== dayId);
    const renumbered = renumberAutoDayTitles(nextDays);
    setState((current) => ({ ...current, days: renumbered }));
    if (
      selectedDayId === dayId ||
      !renumbered.some((day) => day.id === selectedDayId)
    ) {
      setSelectedDayId(
        renumbered[Math.min(index, renumbered.length - 1)]?.id ?? "",
      );
    }
    markDirty();
  }

  function moveDay(index: number, direction: -1 | 1) {
    const nextDays = moveItem(state.days, index, direction);
    if (nextDays === state.days) return;
    setState((current) => ({
      ...current,
      days: renumberAutoDayTitles(nextDays),
    }));
    markDirty();
  }

  function openAddActivity(dayId: string) {
    const day = state.days.find((entry) => entry.id === dayId);
    if (!day) return;
    if (day.activities.length >= 30) {
      toast.error("A day can have up to 30 stops.");
      return;
    }
    setSelectedDayId(dayId);
    setEditor({
      key: uid(),
      dayId,
      initial: blankActivity(day.activities.length === 0 ? "Attraction" : "Food"),
    });
  }

  function openEditActivity(dayId: string, activity: ActivityState) {
    setSelectedDayId(dayId);
    setEditor({
      key: uid(),
      dayId,
      activityId: activity.id,
      initial: { ...activity },
    });
  }

  function saveActivity(activity: ActivityState) {
    if (!editor) return;
    const day = state.days.find((entry) => entry.id === editor.dayId);
    if (!day) {
      setEditor(null);
      return;
    }
    if (!editor.activityId && day.activities.length >= 30) {
      toast.error("A day can have up to 30 stops.");
      setEditor(null);
      return;
    }

    setState((current) => ({
      ...current,
      days: current.days.map((entry) =>
        entry.id === editor.dayId
          ? {
              ...entry,
              activities: editor.activityId
                ? entry.activities.map((item) =>
                    item.id === editor.activityId ? activity : item,
                  )
                : [...entry.activities, activity],
            }
          : entry,
      ),
    }));
    setSelectedDayId(editor.dayId);
    setEditor(null);
    markDirty();
    toast.success(editor.activityId ? "Stop updated." : "Stop added.");
  }

  function duplicateActivity(dayId: string, activity: ActivityState) {
    const day = state.days.find((entry) => entry.id === dayId);
    if (!day) return;
    if (day.activities.length >= 30) {
      toast.error("A day can have up to 30 stops.");
      return;
    }
    const index = day.activities.findIndex((entry) => entry.id === activity.id);
    const copy = cloneActivity({
      ...activity,
      title: activity.title ? `${activity.title} (copy)` : "",
    });
    const activities = [...day.activities];
    activities.splice(index + 1, 0, copy);
    setState((current) => ({
      ...current,
      days: current.days.map((entry) =>
        entry.id === dayId ? { ...entry, activities } : entry,
      ),
    }));
    setSelectedDayId(dayId);
    markDirty();
    toast.success("Stop duplicated.");
  }

  function removeActivity(dayId: string, activityId: string) {
    setState((current) => ({
      ...current,
      days: current.days.map((day) =>
        day.id === dayId
          ? {
              ...day,
              activities: day.activities.filter(
                (activity) => activity.id !== activityId,
              ),
            }
          : day,
      ),
    }));
    markDirty();
  }

  function moveActivity(dayId: string, activityId: string, direction: -1 | 1) {
    setState((current) => ({
      ...current,
      days: current.days.map((day) => {
        if (day.id !== dayId) return day;
        const index = day.activities.findIndex(
          (activity) => activity.id === activityId,
        );
        if (index === -1) return day;
        return {
          ...day,
          activities: moveItem(day.activities, index, direction),
        };
      }),
    }));
    markDirty();
  }

  function moveActivityToDay(
    fromDayId: string,
    activityId: string,
    toDayId: string,
  ) {
    if (fromDayId === toDayId) return;
    const source = state.days.find((day) => day.id === fromDayId);
    const activity = source?.activities.find((entry) => entry.id === activityId);
    const target = state.days.find((day) => day.id === toDayId);
    if (!activity || !target) return;
    if (target.activities.length >= 30) {
      toast.error("That day already has 30 stops.");
      return;
    }
    setState((current) => ({
      ...current,
      days: current.days.map((day) => {
        if (day.id === fromDayId) {
          return {
            ...day,
            activities: day.activities.filter((entry) => entry.id !== activityId),
          };
        }
        if (day.id === toDayId) {
          return { ...day, activities: [...day.activities, activity] };
        }
        return day;
      }),
    }));
    markDirty();
    toast.success("Stop moved.");
  }

  function navigateToIssue(issue: StudioIssue) {
    setMaxStep((current) =>
      current < issue.target.step ? issue.target.step : current,
    );
    setStep(issue.target.step);
    if (issue.target.dayId) setSelectedDayId(issue.target.dayId);

    if (issue.target.dayId && issue.target.activityId) {
      const day = state.days.find((entry) => entry.id === issue.target.dayId);
      const activity = day?.activities.find(
        (entry) => entry.id === issue.target.activityId,
      );
      if (activity) {
        setEditor({
          key: uid(),
          dayId: issue.target.dayId,
          activityId: activity.id,
          initial: { ...activity },
        });
      }
    }
    if (issue.target.fieldId) focusField(issue.target.fieldId);
    scrollToStudio();
  }

  function goToStep(next: StudioStep) {
    setStep(next);
    scrollToStudio();
  }

  function continueStep() {
    const found =
      step === 0
        ? validateBasicsStep(state)
        : step === 1
          ? validateRouteStep(state)
          : validateCoverStep(state);

    if (found.length > 0) {
      setIssues(found);
      setServerError("");
      toast.error(found[0].message);
      if (step === 2) {
        focusField("studio-cover");
        return;
      }
      navigateToIssue(found[0]);
      return;
    }

    const next = Math.min(step + 1, 3) as StudioStep;
    setMaxStep((current) => (current < next ? next : current));
    setStep(next);
    setIssues([]);
    scrollToStudio();
  }

  function leaveStudio() {
    if (dirty && !published) {
      const leave = window.confirm(
        "You have unsaved changes. Leave Trip Studio and lose this local draft?",
      );
      if (!leave) return;
    }
    router.push(official ? "/admin/templates" : "/my-trips?tab=my-templates");
  }

  function goBack() {
    if (step > 0) {
      setStep((step - 1) as StudioStep);
      scrollToStudio();
      return;
    }
    leaveStudio();
  }

  async function submit(status: "draft" | "published") {
    if (actionLock.current) return;

    if (status === "draft" && state.estimatedBudget.trim()) {
      const budgetIssue = validateBasicsStep(state).find((issue) => issue.path === "estimatedBudget");
      if (budgetIssue) {
        setIssues([budgetIssue]);
        toast.error(budgetIssue.message);
        navigateToIssue(budgetIssue);
        return;
      }
    }

    if (status === "published") {
      const found = buildBlockingIssues(state);
      if (found.length > 0) {
        setIssues(found);
        setStep(3);
        setMaxStep(3);
        setServerError("");
        toast.error(
          `Fix ${found.length} blocking ${
            found.length === 1 ? "issue" : "issues"
          } before publishing.`,
        );
        document.getElementById("readiness-heading")?.scrollIntoView({
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
            ? "auto"
            : "smooth",
          block: "start",
        });
        return;
      }
    }

    actionLock.current = true;
    setPending(status);
    setServerError("");
    setServerIssues([]);
    setIssues([]);
    setSaveFailed(false);

    const wasPublished = state.status === "published";
    const payload = {
      official,
      title: state.title,
      description: state.description,
      province: state.province,
      category: state.category,
      coverImageUrl: state.coverImageUrl,
      estimatedBudget: Number(state.estimatedBudget) || 0,
      status,
      days: state.days.map((day, dayIndex) => ({
        title: day.title,
        description: day.description,
        activities: day.activities.map((activity, activityIndex) => ({
          title: activity.title,
          activityType: activity.activityType,
          startTime: activity.startTime,
          endTime: activity.endTime,
          location: activity.location,
          destinationId: activity.destinationId || null,
          description: activity.description,
          timeLabel: activity.timeLabel,
          mapUrl: activity.mapUrl,
          coverImageUrl: activity.coverImageUrl,
          galleryUrls: activity.galleryUrls,
          estimatedCost: Number(activity.estimatedCost ?? 0) || 0,
          sortOrder: activityIndex,
        })),
        dayNumber: dayIndex + 1,
      })),
    };

    const editing = Boolean(record);
    const url = editing ? `/api/templates/${record?.id}` : "/api/templates";
    const method = editing ? "PATCH" : "POST";

    try {
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (response.status === 401) {
        router.push(
          `/sign-in?redirect_url=${encodeURIComponent(window.location.pathname)}`,
        );
        return;
      }

      const data = (await response.json().catch(() => null)) as
        | {
            id?: string;
            slug?: string;
            error?: string;
            issues?: ServerIssue[];
          }
        | null;

      if (!response.ok) {
        setServerError(data?.error ?? "Could not save the template.");
        setServerIssues(data?.issues ?? []);
        setIssues(
          (data?.issues ?? []).map((issue) => ({
            path: issue.path,
            message: issue.message,
            target: serverTarget(issue.path, state.days),
          })),
        );
        setSaveFailed(true);
        toast.error(data?.error ?? "Could not save the template.");
        window.setTimeout(() => {
          document.getElementById("studio-server-error")?.scrollIntoView({
            behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
              ? "auto"
              : "smooth",
            block: "center",
          });
        }, 120);
        return;
      }

      const nextRecord =
        editing && record
          ? record
          : data?.id && data.slug
            ? { id: data.id, slug: data.slug }
            : null;

      if (nextRecord) setRecord(nextRecord);
      if (!editing && nextRecord) {
        window.history.replaceState(
          window.history.state,
          "",
          official ? `/admin/templates/${nextRecord.slug}/edit` : `/templates/${nextRecord.slug}/edit`,
        );
      }

      setState((current) => ({ ...current, status }));
      setDirty(false);
      setLastSave(status);
      setSaveFailed(false);
      try {
        window.localStorage.removeItem(storageKey);
      } catch {
        // Ignore storage failures.
      }

      if (status === "published") {
        setPublished({
          slug: nextRecord?.slug ?? data?.slug,
          title: state.title,
          dayCount: state.days.length,
          activityCount: activityCount(state.days),
        });
        toast.success("Template published.");
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        toast.success(
          wasPublished
            ? "Draft saved. This template is no longer published."
            : "Draft saved.",
        );
        setServerError("");
      }
    } catch {
      setServerError("Network error. Check your connection and try again.");
      setSaveFailed(true);
      toast.error("Network error. Try again.");
      window.setTimeout(() => {
        document.getElementById("studio-server-error")?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      }, 120);
    } finally {
      actionLock.current = false;
      setPending(null);
    }
  }

  async function deleteTemplate() {
    if (!record || actionLock.current) return;
    actionLock.current = true;
    setPending("delete");
    try {
      const response = await fetch(`/api/templates/${record.id}`, {
        method: "DELETE",
      });
      if (response.status === 401) {
        router.push("/sign-in");
        return;
      }
      if (!response.ok) {
        toast.error("Could not delete the template.");
        return;
      }
      try {
        window.localStorage.removeItem(storageKey);
      } catch {
        // Ignore storage failures.
      }
      toast.success("Template deleted.");
      router.push(official ? "/admin/templates" : "/my-trips?tab=my-templates");
      router.refresh();
    } catch {
      toast.error("Network error. Try again.");
    } finally {
      actionLock.current = false;
      setPending(null);
    }
  }

  function restoreRecovery() {
    if (!recovery) return;
    const recovered = sanitizeRecoveredState(recovery.state);
    setState(recovered);
    setSelectedDayId(recovered.days[0]?.id ?? "");
    setDirty(true);
    setLastSave(null);
    setSaveFailed(false);
    setStep(0);
    setMaxStep(mode === "edit" ? 3 : 0);
    setRecovery(null);
    setIssues([]);
    toast.success(
      "Local recovery restored. Save draft to store it on the server.",
    );
  }

  function discardRecovery() {
    setRecovery(null);
    try {
      window.localStorage.removeItem(storageKey);
    } catch {
      // Ignore storage failures.
    }
  }

  const saveStatus = pending === "draft" || pending === "published"
    ? "saving"
    : saveFailed
      ? "error"
      : dirty
        ? "dirty"
        : lastSave
          ? "saved"
          : "clean";

  const saveStatusLabel =
    saveStatus === "saving"
      ? "Saving…"
      : saveStatus === "error"
        ? "Couldn’t save"
        : saveStatus === "dirty"
          ? "Unsaved changes"
          : lastSave === "published"
            ? "Published"
            : lastSave === "draft"
              ? "Draft saved"
              : initialData
                ? "Saved"
                : "Not saved yet";

  const publishLabel =
    state.status === "published" ? "Update published" : "Publish template";

  if (published) {
    return (
      <div className="pb-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href={official ? "/admin/templates" : "/my-trips?tab=my-templates"}
            className="inline-flex h-11 items-center gap-1.5 rounded-full border border-border bg-card px-4 text-xs font-medium text-foreground transition-colors hover:bg-muted"
          >
            <ArrowLeft aria-hidden className="size-3.5" />
            {official ? "Back to templates" : "Back to My Templates"}
          </Link>
          <span className="rounded-full border border-success/25 bg-success/10 px-3 py-1.5 text-[0.65rem] font-semibold text-success">
            Published
          </span>
        </div>
        <div className="mt-6">
          <StudioSuccess
            slug={published.slug}
            title={published.title}
            dayCount={published.dayCount}
            activityCount={published.activityCount}
          />
        </div>
      </div>
    );
  }

  return (
    <div id="trip-studio-top" className="scroll-mt-24 pb-40 lg:pb-32">
      <header>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={leaveStudio}
                className="inline-flex h-11 items-center gap-1.5 rounded-full border border-border bg-card px-4 text-xs font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <ArrowLeft aria-hidden className="size-3.5" />
                {official ? "Admin templates" : "My Templates"}
              </button>
              {state.status === "published" && initialData?.slug && (
                <Link
                  href={`/templates/${initialData.slug}`}
                  onClick={(event) => {
                    if (
                      dirty &&
                      !window.confirm(
                        "You have unsaved changes. Leave Trip Studio and open the public route?",
                      )
                    ) {
                      event.preventDefault();
                    }
                  }}
                  className="inline-flex h-11 items-center gap-1.5 rounded-full border border-border bg-card px-4 text-xs font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  View public route
                  <ExternalLink aria-hidden className="size-3.5" />
                </Link>
              )}
            </div>

            <h1 className="mt-4 font-heading text-[clamp(2.8rem,7vw,5.2rem)] font-bold leading-[0.9] tracking-[-0.065em] text-foreground">
              Trip Studio.
            </h1>
            <p className="mt-3 text-sm font-semibold text-travel-deep">
              Good trips deserve to be shared.
            </p>
            <p className="mt-1.5 max-w-2xl text-sm leading-6 text-muted-foreground">
              Turn your adventure into a reusable travel plan for the community.
            </p>
          </div>

          <div className="flex shrink-0 flex-col items-start gap-2 sm:items-end">
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[0.62rem] font-semibold",
                state.status === "published"
                  ? "border-success/25 bg-success/10 text-success"
                  : "border-border bg-muted text-muted-foreground",
              )}
            >
              <span
                aria-hidden
                className={cn(
                  "size-1.5 rounded-full",
                  state.status === "published" ? "bg-success" : "bg-warning",
                )}
              />
              {state.status === "published"
                ? "Published template"
                : record || initialData
                  ? "Private draft"
                  : "New draft"}
            </span>
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[0.62rem] font-medium",
                saveStatus === "error"
                  ? "border-destructive/25 bg-destructive/10 text-destructive"
                  : saveStatus === "dirty"
                    ? "border-warning/25 bg-warning/10 text-foreground"
                    : saveStatus === "saving"
                      ? "border-border bg-card text-muted-foreground"
                      : "border-border bg-card text-muted-foreground",
              )}
              aria-live="polite"
            >
              {saveStatus === "saving" ? (
                <Loader2 aria-hidden className="size-3 animate-spin" />
              ) : saveStatus === "dirty" ? (
                <Circle aria-hidden className="size-2.5 fill-warning text-warning" />
              ) : saveStatus === "error" ? (
                <TriangleAlert aria-hidden className="size-3" />
              ) : saveStatus === "saved" ||
                (saveStatus === "clean" && initialData) ? (
                <Check aria-hidden className="size-3" />
              ) : (
                <Circle aria-hidden className="size-2.5 text-muted-foreground" />
              )}
              {saveStatusLabel}
            </span>
          </div>
        </div>
      </header>

      {recovery && (
        <div
          role="status"
          className="mt-5 rounded-2xl border border-warning/30 bg-warning/5 p-4"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold text-foreground">
                Unsaved work found on this device
              </p>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">
                A local recovery from {formatSavedAt(recovery.savedAt)} is stored in
                this browser only. Restore it to keep editing, or discard it.
                Traveler data stays on this device.
              </p>
            </div>
            <div className="flex shrink-0 gap-2">
              <Button
                type="button"
                variant="outline"
                className="h-11 rounded-xl border-border"
                onClick={discardRecovery}
              >
                Discard
              </Button>
              <Button
                type="button"
                className="h-11 rounded-xl bg-lime font-semibold text-forest hover:bg-lime-deep"
                onClick={restoreRecovery}
              >
                Restore
              </Button>
            </div>
          </div>
        </div>
      )}

      {serverError && step !== 3 && (
        <div
          id="studio-server-error"
          role="alert"
          className="mt-5 rounded-2xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
        >
          <p className="font-medium">{serverError}</p>
          {serverIssues.length > 0 && (
            <ul className="mt-1.5 list-disc space-y-1 pl-5 text-xs">
              {serverIssues.slice(0, 6).map((issue) => (
                <li key={`${issue.path}-${issue.message}`}>
                  {issue.path
                    ? `${issuePathLabel(issue.path, state.days)}: `
                    : ""}
                  {issue.message}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <div className="mt-5">
        <StepProgress step={step} maxStep={maxStep} onStepSelect={goToStep} />
      </div>

      <div className="mt-5 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_380px] xl:grid-cols-[minmax(0,1fr)_410px]">
        <main className="min-w-0 [&_button]:scroll-mb-44 [&_input]:scroll-mb-44 [&_textarea]:scroll-mb-44">
          {step === 0 && (
            <StepBasics
              state={state}
              provinces={provinces}
              destinations={destinations}
              issues={issues}
              compactCover
              update={update}
            />
          )}

          {step === 1 && (
            <StepRoute
              state={state}
              destinations={destinations}
              issues={issues}
              selectedDayId={selectedDayId}
              onSelectDay={setSelectedDayId}
              onEditDay={(dayId, patch) => updateDay(dayId, patch)}
              onAddDay={addDay}
              onDuplicateDay={duplicateDay}
              onRemoveDay={removeDay}
              onMoveDay={moveDay}
              onAddActivity={openAddActivity}
              onEditActivity={openEditActivity}
              onDuplicateActivity={duplicateActivity}
              onRemoveActivity={removeActivity}
              onMoveActivity={moveActivity}
              onMoveActivityToDay={moveActivityToDay}
            />
          )}

          {step === 2 && (
            <StepGallery
              state={state}
              destinations={destinations}
              gallery={gallery}
              coverError={
                issues.find((issue) => issue.path === "coverImageUrl")?.message
              }
              onCoverChange={(coverImageUrl) => update({ coverImageUrl })}
            />
          )}

          {step === 3 && (
            <StepReview
              state={state}
              creator={creator}
              destinations={destinations}
              gallery={gallery}
              blocking={blocking}
              recommendations={recommendations}
              serverError={serverError}
              serverIssues={serverIssues}
              pending={pending}
              canDelete={Boolean(record)}
              onGoToIssue={navigateToIssue}
              onPublish={() => void submit("published")}
              onSaveDraft={() => void submit("draft")}
              onDelete={deleteTemplate}
            />
          )}
        </main>

        <StudioSidebar
          step={step}
          state={state}
          creator={creator}
          destinations={destinations}
          gallery={gallery}
          blocking={blocking}
        />
      </div>

      <div
        className={cn(
          "fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 px-3 pb-[calc(0.7rem+env(safe-area-inset-bottom))] pt-2.5 backdrop-blur-xl lg:bottom-5 lg:left-1/2 lg:right-auto lg:w-[calc(100%-3rem)] lg:max-w-[1280px] lg:-translate-x-1/2 lg:rounded-[14px] lg:border lg:px-4 lg:py-3 lg:shadow-float",
          keyboardOpen && "max-lg:hidden",
        )}
      >
        <div className="mx-auto flex max-w-[1280px] items-center gap-2">
          <div className="mr-auto hidden min-w-0 lg:block">
            <p className="text-[0.55rem] font-bold uppercase tracking-[0.13em] text-muted-foreground">
              Step {step + 1} of {4}
            </p>
            <p className="mt-0.5 truncate text-xs font-semibold text-foreground">
              {step === 0
                ? "Trip basics"
                : step === 1
                  ? "Build your route"
                  : step === 2
                    ? "Photos & gallery"
                    : "Review & publish"}
            </p>
            <p className="mt-1 flex items-center gap-1.5 text-[0.6rem] text-muted-foreground">
              {saveStatus === "saving" ? (
                <Loader2 aria-hidden className="size-2.5 animate-spin" />
              ) : saveStatus === "dirty" ? (
                <Circle aria-hidden className="size-2 fill-warning text-warning" />
              ) : saveStatus === "error" ? (
                <TriangleAlert aria-hidden className="size-2.5 text-destructive" />
              ) : saveStatus === "saved" ||
                (saveStatus === "clean" && initialData) ? (
                <Check aria-hidden className="size-2.5 text-success" />
              ) : (
                <Circle aria-hidden className="size-2 text-muted-foreground" />
              )}
              {saveStatusLabel}
            </p>
          </div>

          <Button
            type="button"
            variant="outline"
            onClick={goBack}
            className="h-11 shrink-0 rounded-[10px] border-border px-3 sm:px-4"
          >
            {step === 0 ? (
              <ArrowLeft aria-hidden className="size-4" />
            ) : (
              <ChevronLeft aria-hidden className="size-4" />
            )}
            Back
          </Button>

          <Button
            type="button"
            variant="outline"
            onClick={() => void submit("draft")}
            disabled={pending !== null}
            className="h-11 shrink-0 rounded-[10px] border-border px-3 sm:px-4"
          >
            {pending === "draft" ? (
              <Loader2 aria-hidden className="size-4 animate-spin" />
            ) : (
              <Save aria-hidden className="size-4" />
            )}
            <span className="sm:hidden">Save</span>
            <span className="hidden sm:inline">Save draft</span>
          </Button>

          {step < 3 ? (
            <Button
              type="button"
              onClick={continueStep}
              disabled={pending !== null}
              className="h-11 shrink-0 rounded-[10px] bg-lime px-3 font-semibold text-forest hover:bg-lime-deep sm:px-4"
            >
              Continue
              <ArrowRight aria-hidden className="size-4" />
            </Button>
          ) : (
            <Button
              type="button"
              onClick={() => void submit("published")}
              disabled={pending !== null}
              className="h-11 shrink-0 rounded-[10px] bg-lime px-3 font-semibold text-forest hover:bg-lime-deep sm:px-4"
            >
              {pending === "published" ? (
                <Loader2 aria-hidden className="size-4 animate-spin" />
              ) : (
                <Send aria-hidden className="size-4" />
              )}
              <span className="sm:hidden">Publish</span>
              <span className="hidden sm:inline">{publishLabel}</span>
            </Button>
          )}
        </div>
      </div>

      {editor && (
        <ActivitySheet
          key={editor.key}
          dayTitle={
            state.days.find((day) => day.id === editor.dayId)?.title ?? "Day"
          }
          initial={editor.initial}
          mode={editor.activityId ? "edit" : "add"}
          destinations={destinations}
          onSave={saveActivity}
          onClose={() => setEditor(null)}
        />
      )}
    </div>
  );
}
