"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Clock3,
  MapPin,
  MapPinOff,
  Route,
  Save,
  TriangleAlert,
  Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { SelectField } from "@/components/ui/select-field";
import { SearchableSelect } from "@/components/ui/searchable-select";
import { Textarea } from "@/components/ui/textarea";
import { TimePicker } from "@/components/ui/time-picker";
import {
  ACTIVITY_TYPES,
  type ActivityType,
} from "@/lib/types";
import { cn } from "@/lib/utils";
import {
  TIME_PATTERN,
  type ActivityState,
  type DestinationOption,
} from "./types";

type EditorErrors = Partial<
  Record<
    "title" | "location" | "startTime" | "endTime" | "estimatedCost" | "description",
    string
  >
>;

function focusField(id: string) {
  window.setTimeout(() => {
    document.getElementById(id)?.focus();
  }, 40);
}

export function ActivitySheet({
  dayTitle,
  initial,
  mode,
  destinations,
  onSave,
  onClose,
}: {
  dayTitle: string;
  initial: ActivityState;
  mode: "add" | "edit";
  destinations: DestinationOption[];
  onSave: (activity: ActivityState) => void;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState<ActivityState>(() => ({ ...initial }));
  const [errors, setErrors] = useState<EditorErrors>({});
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  const destinationMap = useMemo(
    () => new Map(destinations.map((destination) => [destination.id, destination])),
    [destinations],
  );
  const selectedDestination = destinationMap.get(draft.destinationId);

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

  const patch = (value: Partial<ActivityState>) => {
    setDraft((current) => ({ ...current, ...value }));
    setErrors({});
  };

  function chooseDestination(destinationId: string) {
    const previous = destinationMap.get(draft.destinationId);
    const next = destinationMap.get(destinationId);
    const previousSuggestion = previous ? `Visit ${previous.name}` : "";
    const nextSuggestion = next ? `Visit ${next.name}` : "";
    const previousLocation = previous
      ? `${previous.name}, ${previous.province}`
      : "";

    setDraft((current) => {
      const titleIsAutomatic =
        !current.title.trim() || current.title === previousSuggestion;
      const locationIsAutomatic =
        !current.location.trim() || current.location === previousLocation;

      return {
        ...current,
        destinationId,
        title:
          next && titleIsAutomatic
            ? nextSuggestion
            : next && !current.title.trim()
              ? nextSuggestion
              : current.title,
        location:
          next && locationIsAutomatic
            ? `${next.name}, ${next.province}`
            : current.location,
      };
    });
    setErrors({});
  }

  function save() {
    const nextErrors: EditorErrors = {};
    if (draft.title.trim().length < 2) {
      nextErrors.title = "Add a stop title (at least 2 characters).";
    }
    if (draft.location.trim().length < 2) {
      nextErrors.location = "Add a location so travelers can find this stop.";
    }
    if (!TIME_PATTERN.test(draft.startTime)) {
      nextErrors.startTime = "Set a valid start time.";
    }
    if (!TIME_PATTERN.test(draft.endTime)) {
      nextErrors.endTime = "Set a valid end time.";
    }
    if (
      draft.estimatedCost !== null &&
      (!Number.isFinite(draft.estimatedCost) ||
        draft.estimatedCost < 0 ||
        draft.estimatedCost > 100000)
    ) {
      nextErrors.estimatedCost = "Use a cost between 0 and 100,000 USD.";
    }
    if (draft.description.length > 2000) {
      nextErrors.description = "Keep the note under 2,000 characters.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      if (nextErrors.title) focusField("studio-activity-title");
      else if (nextErrors.location) focusField("studio-activity-location");
      else if (nextErrors.startTime) focusField("studio-activity-start");
      else if (nextErrors.endTime) focusField("studio-activity-end");
      else if (nextErrors.estimatedCost) focusField("studio-activity-cost");
      else focusField("studio-activity-description");
      return;
    }

    onSave({
      ...draft,
      title: draft.title.trim(),
      location: draft.location.trim(),
      description: draft.description.trim(),
    });
  }

  return (
    <Sheet
      defaultOpen
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
    >
      <SheetContent
        side="right"
        className="!w-full gap-0 border-0 bg-background p-0 sm:!max-w-[560px] sm:border-l sm:border-border"
      >
        <SheetHeader className="border-b border-border px-5 py-5 pr-14">
          <p className="text-[0.6rem] font-bold uppercase tracking-[0.16em] text-travel-deep">
            {dayTitle}
          </p>
          <SheetTitle className="font-heading text-xl font-semibold tracking-[-0.03em] text-foreground">
            {mode === "add" ? "Add a stop" : "Edit stop"}
          </SheetTitle>
          <SheetDescription className="text-xs leading-5 text-muted-foreground">
            Keep the details practical: when, where, what it costs, and anything
            another traveler should know.
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5 [&_button]:scroll-mb-40 [&_input]:scroll-mb-40 [&_textarea]:scroll-mb-40">
          <div>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <Label htmlFor="studio-activity-title" className="text-sm">
                Stop title
              </Label>
              <span className="nums text-[0.65rem] text-muted-foreground">
                {draft.title.length}/160
              </span>
            </div>
            <Input
              id="studio-activity-title"
              value={draft.title}
              onChange={(event) => patch({ title: event.target.value })}
              placeholder="e.g. Sunset at Kep Beach"
              className="mt-2 h-11 rounded-xl border-input"
              aria-invalid={Boolean(errors.title)}
              aria-describedby={errors.title ? "studio-activity-title-error" : undefined}
              autoFocus
              autoComplete="off"
            />
            {errors.title && (
              <p id="studio-activity-title-error" className="mt-1.5 text-xs text-destructive">
                {errors.title}
              </p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label className="text-sm">Stop type</Label>
              <div className="mt-2">
                <SelectField
                  value={draft.activityType}
                  onValueChange={(value) =>
                    patch({ activityType: value as ActivityType })
                  }
                  options={ACTIVITY_TYPES.map((type) => ({ value: type, label: type }))}
                  ariaLabel="Activity type"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="studio-activity-cost" className="text-sm">
                Estimated cost (USD)
              </Label>
              <div className="relative mt-2">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                  $
                </span>
                <Input
                  id="studio-activity-cost"
                  type="number"
                  min={0}
                  max={100000}
                  step={1}
                  value={draft.estimatedCost === null ? "" : draft.estimatedCost}
                  onChange={(event) => {
                    const raw = event.target.value;
                    if (raw === "") {
                      patch({ estimatedCost: null });
                      return;
                    }
                    const parsed = Number(raw);
                    patch({
                      estimatedCost: Number.isFinite(parsed) ? parsed : null,
                    });
                  }}
                  placeholder="Leave blank if unknown"
                  className="h-11 rounded-xl border-input pl-7"
                  aria-invalid={Boolean(errors.estimatedCost)}
                  aria-describedby={
                    errors.estimatedCost
                      ? "studio-activity-cost-error"
                      : "studio-activity-cost-help"
                  }
                />
              </div>
              {errors.estimatedCost ? (
                <p id="studio-activity-cost-error" className="mt-1.5 text-xs text-destructive">
                  {errors.estimatedCost}
                </p>
              ) : (
                <p id="studio-activity-cost-help" className="mt-1.5 text-[0.65rem] leading-4 text-muted-foreground">
                  Leave blank if unknown. Enter 0 only if it is genuinely free.
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="studio-activity-start" className="mb-2 block text-sm">
                Starts
              </Label>
              <TimePicker
                id="studio-activity-start"
                value={draft.startTime}
                onChange={(value) => patch({ startTime: value })}
                ariaLabel="Activity start time"
              />
              {errors.startTime && (
                <p className="mt-1 text-xs text-destructive">{errors.startTime}</p>
              )}
            </div>
            <div>
              <Label htmlFor="studio-activity-end" className="mb-2 block text-sm">
                Ends
              </Label>
              <TimePicker
                id="studio-activity-end"
                value={draft.endTime}
                onChange={(value) => patch({ endTime: value })}
                ariaLabel="Activity end time"
              />
              {errors.endTime && (
                <p className="mt-1 text-xs text-destructive">{errors.endTime}</p>
              )}
            </div>
          </div>

          <div>
            <Label htmlFor="studio-activity-location" className="text-sm">
              Location
            </Label>
            <Input
              id="studio-activity-location"
              value={draft.location}
              onChange={(event) => patch({ location: event.target.value })}
              placeholder="Venue, neighborhood, or address"
              className="mt-2 h-11 rounded-xl border-input"
              aria-invalid={Boolean(errors.location)}
              aria-describedby={
                errors.location ? "studio-activity-location-error" : undefined
              }
            />
            {errors.location && (
              <p id="studio-activity-location-error" className="mt-1.5 text-xs text-destructive">
                {errors.location}
              </p>
            )}
          </div>

          <div>
            <Label htmlFor="studio-activity-destination" className="text-sm">
              Destination
              <span className="text-[0.65rem] font-normal text-muted-foreground">
                Optional
              </span>
            </Label>
            <div className="mt-2">
              <SearchableSelect
                id="studio-activity-destination"
                value={draft.destinationId}
                onValueChange={chooseDestination}
                options={[
                  { value: "", label: "No destination", hint: "This stop won't appear on the map" },
                  ...destinations.map((destination) => ({
                    value: destination.id,
                    label: destination.name,
                    hint: destination.province,
                  })),
                ]}
                placeholder="Link a destination"
                searchPlaceholder="Search destinations…"
                ariaLabel="Activity destination"
              />
            </div>
            <div
              className={
                selectedDestination
                  ? "mt-2 flex items-start gap-2 rounded-lg bg-muted/60 px-2.5 py-2 text-[0.65rem] leading-4 text-muted-foreground"
                  : "mt-2 flex items-start gap-2 rounded-lg bg-warning/10 px-2.5 py-2 text-[0.65rem] leading-4 text-foreground"
              }
            >
              {!selectedDestination ? (
                <>
                  <MapPinOff aria-hidden className="mt-0.5 size-3.5 shrink-0 text-warning" />
                  <p>
                    <span className="font-semibold">No map marker.</span> This
                    stop won&apos;t appear on the public map. Link a destination
                    to place it.
                  </p>
                </>
              ) : selectedDestination.latitude != null &&
                selectedDestination.longitude != null ? (
                <>
                  <MapPin aria-hidden className="mt-0.5 size-3.5 shrink-0 text-success" />
                  <p>
                    Appears on the map via{" "}
                    <span className="font-semibold text-foreground">
                      {selectedDestination.name}
                    </span>
                    . The destination name, province, and location were filled in
                    for you; the title stays editable.
                  </p>
                </>
              ) : (
                <>
                  <TriangleAlert aria-hidden className="mt-0.5 size-3.5 shrink-0 text-warning" />
                  <p>
                    Linked to{" "}
                    <span className="font-semibold text-foreground">
                      {selectedDestination.name}
                    </span>
                    , but that destination has no map coordinates yet. It may not
                    appear on the public map.
                  </p>
                </>
              )}
            </div>
          </div>

          <div>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <Label htmlFor="studio-activity-description" className="text-sm">
                Practical note
                <span className="text-[0.65rem] font-normal text-muted-foreground">
                  Optional
                </span>
              </Label>
              <span className="nums text-[0.65rem] text-muted-foreground">
                {draft.description.length}/2000
              </span>
            </div>
            <Textarea
              id="studio-activity-description"
              rows={3}
              value={draft.description}
              onChange={(event) => patch({ description: event.target.value })}
              placeholder="What happens here? Add a detail another traveler would need."
              className="mt-2 min-h-24 rounded-xl border-input text-sm leading-6"
              aria-invalid={Boolean(errors.description)}
              aria-describedby={
                errors.description ? "studio-activity-description-error" : undefined
              }
            />
            {errors.description && (
              <p id="studio-activity-description-error" className="mt-1.5 text-xs text-destructive">
                {errors.description}
              </p>
            )}
          </div>

          <div className="grid gap-2 rounded-xl border border-dashed border-border bg-muted/30 p-3 text-[0.65rem] leading-5 text-muted-foreground sm:grid-cols-3">
            <p className="flex items-center gap-1.5">
              <Clock3 aria-hidden className="size-3.5 text-travel-deep" />
              Times use 24-hour steps of 15 minutes.
            </p>
            <p className="flex items-center gap-1.5">
              <Wallet aria-hidden className="size-3.5 text-travel-deep" />
              Costs add to the calculated stop budget.
            </p>
            <p className="flex items-center gap-1.5">
              <Route aria-hidden className="size-3.5 text-travel-deep" />
              Order follows the stop position in the day.
            </p>
          </div>
        </div>

        <SheetFooter
          className={cn(
            "sticky bottom-0 z-10 mt-0 flex-row gap-2 border-t border-border bg-background/95 px-5 pt-3 pb-[calc(0.85rem+env(safe-area-inset-bottom))] backdrop-blur",
            keyboardOpen && "max-lg:hidden",
          )}
        >
          <Button
            type="button"
            variant="outline"
            className="h-11 flex-1 rounded-xl border-border"
            onClick={onClose}
          >
            Cancel
          </Button>
          <Button
            type="button"
            className="h-11 flex-[1.4] rounded-xl bg-lime font-semibold text-forest hover:bg-lime-deep"
            onClick={save}
          >
            <Save aria-hidden className="size-4" />
            {mode === "add" ? "Add stop" : "Save stop"}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
