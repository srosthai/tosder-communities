"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, CalendarDays, Compass, Loader2, Route, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { formatDate, pluralize } from "@/lib/utils";

export function TripCard({
  trip,
}: {
  trip: {
    id: string;
    title: string;
    updatedAt: Date | string;
    startDate: string | null;
    dayCount: number;
    sourceTitle: string | null;
    sourceCreatorName: string | null;
  };
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function removeTrip() {
    setPending(true);
    setError("");
    try {
      const response = await fetch(`/api/trips/${trip.id}`, { method: "DELETE" });
      if (response.status === 401) {
        router.push("/sign-in");
        return;
      }
      if (!response.ok) {
        const message = response.status === 404
          ? "This trip could not be found."
          : "Could not remove this trip.";
        setError(message);
        toast.error(message);
        return;
      }
      toast.success("Trip removed.");
      window.dispatchEvent(new Event("tosder:trips-changed"));
      setOpen(false);
      router.refresh();
    } catch {
      setError("Network error. Try again.");
      toast.error("Network error. Try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <article className="flex flex-col rounded-2xl border border-border bg-card p-3.5 sm:rounded-xl sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <span className="flex size-9 items-center justify-center rounded-full bg-muted text-foreground">
          <Route className="size-4" />
        </span>
        <span className="text-xs text-muted-foreground">{formatDate(trip.updatedAt)}</span>
      </div>
      <h2 className="mt-3 line-clamp-2 font-heading text-base font-semibold leading-snug text-foreground">
        <Link href={`/my-trips/${trip.id}`} className="hover:text-travel-deep">
          {trip.title}
        </Link>
      </h2>
      <p className="mt-2 flex items-center gap-1.5 text-xs text-slate">
        <CalendarDays className="size-3.5 text-travel-deep" />
        {trip.startDate ? formatDate(trip.startDate) : "No start date yet"}
      </p>
      <p className="mt-1 flex items-center gap-1.5 text-xs text-slate">
        <Compass className="size-3.5 text-travel-deep" />
        {pluralize(trip.dayCount, "day")}
      </p>
      {trip.sourceTitle && (
        <p className="mt-4 border-t border-line pt-3 text-[0.7rem] leading-5 text-slate">
          Copied from <span className="font-medium text-ink">{trip.sourceTitle}</span>
          {trip.sourceCreatorName ? ` by ${trip.sourceCreatorName}` : ""}
        </p>
      )}
      <div className="mt-auto flex items-center justify-between gap-3 pt-4">
        <Link
          href={`/my-trips/${trip.id}`}
          className="inline-flex items-center gap-1 text-xs font-semibold text-travel-deep hover:text-travel-deep"
        >
          Open trip
          <ArrowRight className="size-3.5" />
        </Link>
        <button
          type="button"
          onClick={() => {
            setError("");
            setOpen(true);
          }}
          className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2 text-xs font-semibold text-slate transition-colors hover:bg-destructive/10 hover:text-destructive focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <Trash2 aria-hidden className="size-3.5" />
          Remove
        </button>
      </div>

      <AlertDialog
        open={open}
        onOpenChange={(next) => {
          if (!pending) setOpen(next);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove “{trip.title}”?</AlertDialogTitle>
            <AlertDialogDescription>
              This removes the trip from your account, including its notes and
              estimated costs. The original template stays published. This cannot
              be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          {error && (
            <p role="alert" className="rounded-lg border border-destructive/25 bg-destructive/10 px-3 py-2 text-xs text-destructive">
              {error}
            </p>
          )}
          <AlertDialogFooter>
            <AlertDialogCancel disabled={pending} className="h-9 rounded-lg">
              Cancel
            </AlertDialogCancel>
            <Button
              type="button"
              variant="destructive"
              disabled={pending}
              onClick={() => void removeTrip()}
              className="h-9 rounded-lg"
            >
              {pending ? <Loader2 aria-hidden className="size-4 animate-spin" /> : <Trash2 aria-hidden className="size-4" />}
              Remove trip
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </article>
  );
}
