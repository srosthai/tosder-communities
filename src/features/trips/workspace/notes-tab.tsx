"use client";

import { useMemo } from "react";
import {
  ArrowRight,
  Loader2,
  Lock,
  Save,
  StickyNote,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ActivityStatusPill } from "@/features/trips/activity-status";
import { ActivityIcon } from "@/components/templates/detail/activity-icon";
import { pluralize } from "@/lib/utils";
import { SaveStatus, type SavePhase } from "./save-status";
import {
  buildStops,
  type DayState,
  type WorkspaceDestination,
} from "./types";

export function NotesTab({
  notes,
  onNotesChange,
  days,
  destinations,
  onOpenActivity,
  dirty,
  phase,
  saveError,
  onSave,
}: {
  notes: string;
  onNotesChange: (value: string) => void;
  days: DayState[];
  destinations: WorkspaceDestination[];
  onOpenActivity: (dayId: string, activityId: string) => void;
  dirty: boolean;
  phase: SavePhase;
  saveError: string;
  onSave: () => void;
}) {
  const stops = useMemo(
    () => buildStops(days, destinations),
    [days, destinations],
  );
  const activityNotes = stops.filter((stop) => stop.description.trim().length > 0);

  return (
    <section aria-label="Trip notes" className="min-w-0">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-[0.62rem] font-semibold uppercase tracking-[0.12em] text-travel-deep">
            Notes
          </p>
          <h2 className="mt-1 font-heading text-xl font-semibold text-foreground">
            The details that don’t fit in a time slot.
          </h2>
          <p className="mt-1 max-w-2xl text-xs leading-5 text-muted-foreground">
            Booking references, meeting points, food to try, and the small
            reminders that make the route yours.
          </p>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-2.5 py-1 text-[0.6rem] font-semibold text-muted-foreground">
          <Lock aria-hidden className="size-3 text-travel-deep" />
          Only you can read these
        </span>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
        <div className="rounded-2xl border border-border bg-card p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="trip-notes"
              className="text-sm font-semibold text-foreground"
            >
              Trip notes
            </label>
            <span className="text-[0.6rem] tabular-nums text-muted-foreground">
              {notes.length}/6000
            </span>
          </div>
          <p className="mt-0.5 text-[0.66rem] leading-5 text-muted-foreground">
            Stored with this personal trip. It is never copied back to the
            original template.
          </p>
          <Textarea
            id="trip-notes"
            value={notes}
            onChange={(event) => onNotesChange(event.target.value)}
            maxLength={6000}
            rows={12}
            placeholder="Start with the practical bits: reservations, names, phone numbers, what to order, and what to skip."
            className="mt-3 min-h-[18rem] rounded-xl border-input bg-background text-sm leading-6"
          />
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <SaveStatus dirty={dirty} phase={phase} />
            <Button
              type="button"
              variant="lime"
              onClick={onSave}
              disabled={!dirty || phase === "saving"}
              className="h-10 rounded-xl text-xs font-bold"
            >
              {phase === "saving" ? (
                <Loader2 aria-hidden className="size-4 animate-spin" />
              ) : (
                <Save aria-hidden className="size-4" />
              )}
              Save notes
            </Button>
          </div>
          {saveError && (
            <p
              role="alert"
              className="mt-2 rounded-lg border border-destructive/25 bg-destructive/10 px-2.5 py-2 text-[0.65rem] leading-4 text-destructive"
            >
              {saveError}
            </p>
          )}
          <p className="mt-2 text-[0.6rem] leading-4 text-muted-foreground">
            Save notes stores the whole trip, including any unsaved itinerary
            changes. There is no autosave.
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-foreground">
                Stop notes
              </h3>
              <p className="mt-0.5 text-[0.66rem] text-muted-foreground">
                {pluralize(activityNotes.length, "note")} from your itinerary.
              </p>
            </div>
            <span className="flex size-8 items-center justify-center rounded-lg bg-muted text-travel-deep">
              <StickyNote aria-hidden className="size-4" />
            </span>
          </div>

          {activityNotes.length === 0 ? (
            <div className="mt-4 rounded-xl border border-dashed border-border bg-muted/25 px-4 py-8 text-center">
              <p className="text-xs font-semibold text-foreground">
                No stop notes yet
              </p>
              <p className="mx-auto mt-1 max-w-xs text-[0.66rem] leading-5 text-muted-foreground">
                Open a stop and use the Notes field for the practical detail you
                want with you on the day.
              </p>
            </div>
          ) : (
            <div className="mt-3 max-h-[32rem] space-y-2.5 overflow-y-auto pr-1">
              {activityNotes.map((stop) => (
                <article
                  key={stop.id}
                  className="rounded-xl border border-border bg-muted/25 p-3"
                >
                  <div className="flex items-start gap-2.5">
                    <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-card text-travel-deep">
                      <ActivityIcon
                        type={stop.activityType}
                        className="size-4"
                      />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <p className="text-[0.55rem] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                          Day {stop.dayNumber} · Stop {stop.number}
                        </p>
                        <ActivityStatusPill status={stop.status} />
                      </div>
                      <h4 className="mt-0.5 truncate text-xs font-semibold text-foreground">
                        {stop.title}
                      </h4>
                      <p className="mt-1 text-[0.7rem] leading-5 text-muted-foreground">
                        {stop.description}
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          onOpenActivity(stop.dayId, stop.id)
                        }
                        className="mt-1.5 inline-flex items-center gap-1 text-[0.62rem] font-semibold text-travel-deep transition-colors hover:text-foreground"
                      >
                        Open stop
                        <ArrowRight aria-hidden className="size-3" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
          <p className="mt-3 border-t border-border pt-3 text-[0.6rem] leading-4 text-muted-foreground">
            Stop notes come from the description field in the activity editor.
            There is no separate packing checklist or expense journal.
          </p>
        </div>
      </div>
    </section>
  );
}
