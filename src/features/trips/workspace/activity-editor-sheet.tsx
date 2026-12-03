"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  ImageOff,
  MapPin,
  MapPinOff,
  Save,
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { SearchableSelect } from "@/components/ui/searchable-select";
import { SelectField } from "@/components/ui/select-field";
import { TimePicker } from "@/components/ui/time-picker";
import { ActivityStatusControl } from "@/features/trips/activity-status";
import { ACTIVITY_TYPES, type ActivityType } from "@/lib/types";
import type {
  ActivityState,
  DayState,
  WorkspaceDestination,
} from "./types";
import {
  destinationTypeMap,
  formatClock,
  uid,
} from "./types";
import { StopThumbnail } from "./stop-thumbnail";

function initialDraft(activity: ActivityState | null): ActivityState {
  if (!activity) {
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
  return { ...activity };
}

export function ActivityEditorSheet({
  day,
  dayIndex,
  activity,
  destinations,
  onClose,
  onSave,
}: {
  day: DayState;
  dayIndex: number;
  activity: ActivityState | null;
  destinations: WorkspaceDestination[];
  onClose: () => void;
  onSave: (activity: ActivityState) => void;
}) {
  const [draft, setDraft] = useState<ActivityState>(() =>
    initialDraft(activity),
  );
  const [costInput, setCostInput] = useState(() => {
    if (!activity) return "";
    if (activity.costUnknown) return "";
    return String(activity.estimatedCost);
  });
  const [error, setError] = useState("");

  const destination = useMemo(
    () => destinations.find((item) => item.id === draft.destinationId) ?? null,
    [destinations, draft.destinationId],
  );

  const update = (patch: Partial<ActivityState>) =>
    setDraft((current) => ({ ...current, ...patch }));

  function chooseDestination(value: string) {
    if (!value) {
      update({ destinationId: "" });
      return;
    }
    const next = destinations.find((item) => item.id === value);
    if (!next) return;
    setDraft((current) => {
      const previous = destinations.find(
        (item) => item.id === current.destinationId,
      );
      const autoTitle =
        !current.title.trim() || current.title.trim() === previous?.name;
      const previousLocation = previous
        ? `${previous.name}, ${previous.province}`
        : "";
      const autoLocation =
        !current.location.trim() ||
        current.location.trim() === previous?.name ||
        current.location.trim() === previousLocation;

      return {
        ...current,
        destinationId: next.id,
        title: autoTitle ? next.name : current.title,
        location: autoLocation
          ? `${next.name}, ${next.province}`
          : current.location,
        activityType: destinationTypeMap[next.category],
      };
    });
  }

  function save() {
    const title = draft.title.trim();
    const location = draft.location.trim();
    if (title.length < 2) {
      setError("Add a stop title of at least 2 characters.");
      return;
    }
    if (location.length < 2) {
      setError("Add a location or choose a destination.");
      return;
    }
    const rawCost = costInput.trim();
    const costUnknown = rawCost === "";
    const cost = costUnknown ? 0 : Number(rawCost);
    if (!costUnknown && (!Number.isFinite(cost) || cost < 0)) {
      setError("Use a cost of 0 or more, or leave it blank if it is unknown.");
      return;
    }
    onSave({
      ...draft,
      title,
      location,
      estimatedCost: cost,
      costUnknown,
      sourceActivityId: activity?.sourceActivityId ?? null,
    });
  }

  return (
    <Sheet
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <SheetContent
        side="right"
        className="w-full max-w-none gap-0 border-l-0 bg-card p-0 sm:max-w-[560px] sm:border-l"
      >
        <SheetHeader className="border-b border-border px-5 pb-4 pr-14 pt-5 text-left">
          <p className="text-[0.62rem] font-semibold uppercase tracking-[0.12em] text-travel-deep">
            Day {dayIndex + 1} · {day.title}
          </p>
          <SheetTitle className="mt-1 font-heading text-xl leading-tight text-foreground">
            {activity ? "Edit stop" : "Add a stop"}
          </SheetTitle>
          <SheetDescription className="text-xs leading-5">
            {activity
              ? "Changes appear in your private itinerary. Save the workspace to store them."
              : "Choose an existing destination when you want the stop to appear on the map."}
          </SheetDescription>
        </SheetHeader>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-8 pt-5">
          <div className="grid gap-4">
            <div>
              <Label htmlFor="stop-title" className="mb-1.5 block text-xs">
                Title
              </Label>
              <Input
                id="stop-title"
                value={draft.title}
                onChange={(event) => {
                  update({ title: event.target.value });
                  setError("");
                }}
                maxLength={160}
                placeholder="What are you doing?"
                className="h-11 rounded-xl border-input bg-background"
              />
            </div>

            <div>
              <Label htmlFor="stop-destination" className="mb-1.5 block text-xs">
                Destination
              </Label>
              <SearchableSelect
                id="stop-destination"
                value={draft.destinationId}
                onValueChange={chooseDestination}
                options={[
                  { value: "", label: "No destination — custom location" },
                  ...destinations.map((item) => ({
                    value: item.id,
                    label: item.name,
                    hint: item.province,
                  })),
                ]}
                placeholder="Search published destinations"
                searchPlaceholder="Search destinations…"
                ariaLabel={`Destination, ${
                  destinations.find((item) => item.id === draft.destinationId)
                    ?.name ?? "No destination — custom location"
                }`}
              />
              <p className="mt-1.5 text-[0.68rem] leading-5 text-muted-foreground">
                Choosing a destination fills the title, location, type, and photo
                from the real destination record. You can edit them after.
              </p>
            </div>

            {destination && (
              <div className="flex items-center gap-3 rounded-xl border border-border bg-muted/40 p-2.5">
                <StopThumbnail
                  coverImageUrl={destination.coverImageUrl}
                  activityType={draft.activityType}
                  className="size-14"
                />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-foreground">
                    {destination.name}
                  </p>
                  <p className="text-[0.66rem] text-muted-foreground">
                    {destination.province} · {destination.category}
                  </p>
                  <p className="mt-0.5 text-[0.62rem] text-muted-foreground">
                    {destination.latitude !== null &&
                    destination.longitude !== null
                      ? "Map pin available"
                      : "No map coordinates recorded"}
                  </p>
                </div>
              </div>
            )}

            {!destination && (
              <div className="flex items-start gap-2 rounded-xl border border-dashed border-border bg-muted/30 px-3 py-2.5 text-[0.68rem] leading-5 text-muted-foreground">
                <MapPinOff aria-hidden className="mt-0.5 size-3.5 shrink-0" />
                <span>
                  A custom text location stays in the itinerary but will not appear
                  on the map. Link a destination if you want a marker and photo.
                </span>
              </div>
            )}

            {destination &&
              (destination.latitude === null ||
                destination.longitude === null) && (
                <div className="flex items-start gap-2 rounded-xl border border-warning/25 bg-warning/10 px-3 py-2.5 text-[0.68rem] leading-5 text-warning">
                  <AlertTriangle
                    aria-hidden
                    className="mt-0.5 size-3.5 shrink-0"
                  />
                  <span>
                    This destination has no coordinates yet, so the stop cannot be
                    placed on the map. It is left off rather than guessed.
                  </span>
                </div>
              )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="stop-type" className="mb-1.5 block text-xs">
                  Type
                </Label>
                <SelectField
                  id="stop-type"
                  value={draft.activityType}
                  onValueChange={(value) =>
                    update({ activityType: value as ActivityType })
                  }
                  options={ACTIVITY_TYPES.map((type) => ({
                    value: type,
                    label: type,
                  }))}
                  ariaLabel={`Activity type, ${draft.activityType}`}
                />
              </div>
              <div>
                <Label htmlFor="stop-cost" className="mb-1.5 block text-xs">
                  Estimated cost
                </Label>
                <div className="relative">
                  <span
                    aria-hidden
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-muted-foreground"
                  >
                    $
                  </span>
                  <Input
                    id="stop-cost"
                    type="number"
                    min={0}
                    step={1}
                    inputMode="decimal"
                    value={costInput}
                    onChange={(event) => {
                      setCostInput(event.target.value);
                      setError("");
                    }}
                    placeholder="0"
                    className="h-11 rounded-xl border-input bg-background pl-7"
                  />
                </div>
              </div>
            </div>
            <p className="-mt-2 text-[0.64rem] leading-4 text-muted-foreground">
              Type 0 for a free stop. Leave blank when the cost is not decided;
              that stop stays out of the estimated total and is marked Not costed.
              TosDer does not track actual spending.
            </p>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="stop-start" className="mb-1.5 block text-xs">
                  Start
                </Label>
                <TimePicker
                  id="stop-start"
                  value={draft.startTime}
                  onChange={(value) => update({ startTime: value })}
                  ariaLabel={`Start time, ${formatClock(draft.startTime)}`}
                />
              </div>
              <div>
                <Label htmlFor="stop-end" className="mb-1.5 block text-xs">
                  End
                </Label>
                <TimePicker
                  id="stop-end"
                  value={draft.endTime}
                  onChange={(value) => update({ endTime: value })}
                  ariaLabel={`End time, ${formatClock(draft.endTime)}`}
                />
              </div>
            </div>

            <div>
              <Label className="mb-1.5 block text-xs">Status</Label>
              <ActivityStatusControl
                value={draft.status}
                onChange={(status) => update({ status })}
                activityLabel={draft.title.trim() || "this stop"}
              />
            </div>

            <div>
              <Label htmlFor="stop-location" className="mb-1.5 block text-xs">
                Location
              </Label>
              <Input
                id="stop-location"
                value={draft.location}
                onChange={(event) => {
                  update({ location: event.target.value });
                  setError("");
                }}
                maxLength={240}
                placeholder="Venue, neighborhood, or meeting point"
                className="h-11 rounded-xl border-input bg-background"
              />
              {destination && (
                <p className="mt-1.5 flex items-center gap-1 text-[0.64rem] text-muted-foreground">
                  <MapPin aria-hidden className="size-3" />
                  The map pin follows {destination.name}, even if you rename this
                  text location.
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="stop-notes" className="mb-1.5 block text-xs">
                Notes
              </Label>
              <Textarea
                id="stop-notes"
                value={draft.description}
                onChange={(event) => update({ description: event.target.value })}
                rows={4}
                maxLength={2000}
                placeholder="Practical detail, booking reference, or a personal note."
                className="min-h-24 rounded-xl border-input bg-background text-sm"
              />
            </div>

            {!destination && draft.location.trim() && (
              <p className="flex items-center gap-1.5 text-[0.64rem] text-muted-foreground">
                <ImageOff aria-hidden className="size-3.5" />
                No destination photo will be used for this stop.
              </p>
            )}

            {error && (
              <p
                role="alert"
                className="rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive"
              >
                {error}
              </p>
            )}
          </div>
        </div>

        <SheetFooter className="border-t border-border bg-card px-5 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-4">
          <div className="grid grid-cols-2 gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="h-11 rounded-xl"
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="lime"
              onClick={save}
              className="h-11 rounded-xl font-bold"
            >
              <Save aria-hidden className="size-4" />
              {activity ? "Save stop" : "Add stop"}
            </Button>
          </div>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
