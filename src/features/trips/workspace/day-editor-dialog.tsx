"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Trash2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { pluralize } from "@/lib/utils";
import type { DayState } from "./types";

export function DayEditorDialog({
  day,
  dayIndex,
  dayCount,
  onClose,
  onSave,
  onMove,
  onDeleteRequest,
}: {
  day: DayState;
  dayIndex: number;
  dayCount: number;
  onClose: () => void;
  onSave: (patch: { title: string; description: string }) => void;
  onMove: (direction: -1 | 1) => void;
  onDeleteRequest: () => void;
}) {
  const [title, setTitle] = useState(day.title);
  const [description, setDescription] = useState(day.description);
  const [error, setError] = useState("");

  function save() {
    const nextTitle = title.trim();
    if (nextTitle.length < 2) {
      setError("Give the day a title of at least 2 characters.");
      return;
    }
    onSave({ title: nextTitle, description: description.trim() });
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="max-w-md">
        <DialogHeader>
          <p className="text-[0.62rem] font-semibold uppercase tracking-[0.12em] text-travel-deep">
            Day {dayIndex + 1} of {dayCount}
          </p>
          <DialogTitle className="font-heading text-xl">Edit day</DialogTitle>
          <DialogDescription className="text-xs leading-5">
            Rename the day or add a short note. {pluralize(day.activities.length, "stop")} currently in this day.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4">
          <div>
            <Label htmlFor="day-title" className="mb-1.5 block text-xs">
              Day title
            </Label>
            <Input
              id="day-title"
              value={title}
              onChange={(event) => {
                setTitle(event.target.value);
                setError("");
              }}
              maxLength={160}
              className="h-11 rounded-xl border-input bg-background"
            />
          </div>
          <div>
            <Label htmlFor="day-description" className="mb-1.5 block text-xs">
              Day note
            </Label>
            <Textarea
              id="day-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              maxLength={1000}
              rows={3}
              placeholder="Optional: pace, meeting point, or what this day is for."
              className="min-h-20 rounded-xl border-input bg-background text-sm"
            />
          </div>

          <div>
            <p className="mb-1.5 text-xs font-medium text-foreground">
              Reorder day
            </p>
            <div className="grid grid-cols-2 gap-2">
              <Button
                type="button"
                variant="outline"
                disabled={dayIndex === 0}
                onClick={() => onMove(-1)}
                className="h-10 rounded-xl text-xs"
              >
                <ArrowUp aria-hidden className="size-3.5" />
                Move up
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={dayIndex === dayCount - 1}
                onClick={() => onMove(1)}
                className="h-10 rounded-xl text-xs"
              >
                <ArrowDown aria-hidden className="size-3.5" />
                Move down
              </Button>
            </div>
            <p className="mt-1.5 text-[0.64rem] leading-4 text-muted-foreground">
              Day numbers follow this order. Stop numbers restart on each day.
            </p>
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive"
            >
              {error}
            </p>
          )}
        </div>

        <DialogFooter className="gap-2 sm:justify-between">
          <Button
            type="button"
            variant="outline"
            onClick={onDeleteRequest}
            disabled={dayCount <= 1}
            className="h-10 rounded-xl border-destructive/30 text-destructive hover:bg-destructive/10"
            title={
              dayCount <= 1
                ? "A trip needs at least one day"
                : "Remove this day"
            }
          >
            <Trash2 aria-hidden className="size-4" />
            Remove day
          </Button>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="h-10 rounded-xl"
            >
              Cancel
            </Button>
            <Button
              type="button"
              className="h-10 rounded-xl"
              onClick={save}
            >
              Save day
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
