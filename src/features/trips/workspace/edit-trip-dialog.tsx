"use client";

import { useState } from "react";
import { Info, Loader2, Save, Trash2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/ui/date-picker";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatDate } from "@/lib/utils";

export function EditTripDialog({
  title: initialTitle,
  startDate: initialStartDate,
  sourceTitle,
  saveError,
  onClose,
  onSave,
  onDelete,
}: {
  title: string;
  startDate: string;
  sourceTitle: string | null;
  saveError: string;
  onClose: () => void;
  onSave: (title: string, startDate: string) => Promise<boolean>;
  onDelete: () => void;
}) {
  const [title, setTitle] = useState(initialTitle);
  const [startDate, setStartDate] = useState(initialStartDate);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function save() {
    const nextTitle = title.trim();
    if (nextTitle.length < 2) {
      setError("Give the trip a name of at least 2 characters.");
      return;
    }
    setError("");
    setPending(true);
    const ok = await onSave(nextTitle, startDate);
    setPending(false);
    if (ok) onClose();
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !pending) onClose();
      }}
    >
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="font-heading text-xl">
            Trip details
          </DialogTitle>
          <DialogDescription className="text-xs leading-5">
            {sourceTitle
              ? `Personal copy of ${sourceTitle}. These details only change your workspace.`
              : "These details only change your private workspace."}
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4">
          <div>
            <Label htmlFor="edit-trip-title" className="mb-1.5 block text-xs">
              Trip name
            </Label>
            <Input
              id="edit-trip-title"
              value={title}
              onChange={(event) => {
                setTitle(event.target.value);
                setError("");
              }}
              maxLength={140}
              className="h-11 rounded-xl border-input bg-background"
            />
          </div>
          <div>
            <Label htmlFor="edit-trip-start" className="mb-1.5 block text-xs">
              Start date
            </Label>
            <DatePicker
              id="edit-trip-start"
              value={startDate}
              onChange={setStartDate}
              placeholder="Choose a start date"
              ariaLabel={
                startDate
                  ? `Start date, ${formatDate(startDate)}`
                  : "Start date, not set"
              }
            />
            <p className="mt-1.5 text-[0.64rem] leading-4 text-muted-foreground">
              Each day receives a date from here. The final day is calculated from
              the number of days in the itinerary.
            </p>
          </div>

          <div className="flex items-start gap-2 rounded-xl border border-border bg-muted/35 px-3 py-2.5">
            <Info
              aria-hidden
              className="mt-0.5 size-3.5 shrink-0 text-travel-deep"
            />
            <p className="text-[0.66rem] leading-5 text-muted-foreground">
              Description, cover image, and overall template budget are not stored
              on personal trips, so they are not editable here. The cover comes
              from the source template or a linked destination.
            </p>
          </div>

          {(error || saveError) && (
            <p
              role="alert"
              className="rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive"
            >
              {error || saveError}
            </p>
          )}
        </div>

        <DialogFooter className="justify-between gap-2 sm:flex-row">
          <Button
            type="button"
            variant="outline"
            onClick={onDelete}
            disabled={pending}
            className="h-10 rounded-xl border-destructive/30 text-destructive hover:bg-destructive/10"
          >
            <Trash2 aria-hidden className="size-4" />
            Delete trip
          </Button>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={pending}
              className="h-10 rounded-xl"
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="lime"
              onClick={save}
              disabled={pending}
              className="h-10 rounded-xl font-bold"
            >
              {pending ? (
                <Loader2 aria-hidden className="size-4 animate-spin" />
              ) : (
                <Save aria-hidden className="size-4" />
              )}
              Save details
            </Button>
          </div>
        </DialogFooter>
        <p className="-mt-2 text-[0.6rem] leading-4 text-muted-foreground">
          Saving details stores the whole workspace, including any unsaved stops
          or notes.
        </p>
      </DialogContent>
    </Dialog>
  );
}
