"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { PhotoUpload } from "@/components/shared/photo-upload";
import { GalleryUpload } from "./gallery-upload";
import { coordinatesFromMapUrl } from "@/lib/geo";
import type { ActivityState, DestinationOption } from "./types";

export function ActivitySheet({ dayTitle, initial, mode, onSave, onClose }: {
  dayTitle: string;
  initial: ActivityState;
  mode: "add" | "edit";
  destinations: DestinationOption[];
  onSave: (activity: ActivityState) => void;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState(initial);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const patch = (values: Partial<ActivityState>) => setDraft((current) => ({ ...current, ...values }));

  function save() {
    if (draft.title.trim().length < 2) return setError("Enter an activity name.");
    if (draft.mapUrl && (!URL.canParse(draft.mapUrl) || !/^https?:\/\//i.test(draft.mapUrl))) return setError("Enter a valid map link starting with https://.");
    if (draft.estimatedCost !== null && (draft.estimatedCost < 0 || draft.estimatedCost > 100000)) return setError("Enter a budget between $0 and $100,000.");
    if (draft.galleryUrls.length > 6) return setError("Remove photos until the gallery has at most 6.");
    onSave({ ...draft, title: draft.title.trim(), timeLabel: draft.timeLabel.trim() || "Time not set", location: draft.location.trim() || draft.title.trim() });
  }

  return (
    <Sheet open onOpenChange={(open) => { if (!open && !uploading) onClose(); }}>
      <SheetContent side="right" className="!w-full gap-0 bg-background p-0 sm:!max-w-[560px]">
        <SheetHeader className="border-b border-border px-5 py-5 pr-14">
          <SheetTitle>{mode === "add" ? "Add activity" : "Edit activity"}</SheetTitle>
          <SheetDescription>{dayTitle} · Share the details travelers need.</SheetDescription>
        </SheetHeader>
        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <div><Label htmlFor="studio-activity-title">Name</Label><Input id="studio-activity-title" className="mt-2 h-11" value={draft.title} maxLength={160} onChange={(event) => patch({ title: event.target.value })} placeholder="e.g. Sunset at Kep Beach" /></div>
          <div><Label htmlFor="studio-activity-description">Description</Label><Textarea id="studio-activity-description" className="mt-2" rows={3} maxLength={2000} value={draft.description} onChange={(event) => patch({ description: event.target.value })} placeholder="What makes this activity special?" /></div>
          <div><Label htmlFor="studio-activity-time">Time</Label><Input id="studio-activity-time" className="mt-2 h-11" maxLength={160} value={draft.timeLabel} onChange={(event) => patch({ timeLabel: event.target.value })} placeholder="e.g. 9:30 AM or after lunch" /></div>
          <div><Label htmlFor="studio-activity-cost">Estimated budget (USD)</Label><Input id="studio-activity-cost" className="mt-2 h-11" type="number" min="0" max="100000" step="0.01" value={draft.estimatedCost ?? ""} onChange={(event) => patch({ estimatedCost: event.target.value === "" ? null : Number(event.target.value) })} placeholder="e.g. 10" /></div>
          <div>
            <Label>Activity image</Label>
            <p className="mt-1 text-xs text-muted-foreground">The main photo shown for this place.</p>
            <div className="mt-2"><PhotoUpload label={draft.coverImageUrl ? "Replace image" : "Upload image"} disabled={uploading} onPendingChange={setUploading} onUpload={(url) => patch({ coverImageUrl: url })} /></div>
            {draft.coverImageUrl && <div className="mt-3 w-28">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={draft.coverImageUrl} alt="Activity image preview" className="aspect-[4/3] w-full rounded-lg object-cover" />
              <button type="button" className="mt-1 text-xs underline" onClick={() => patch({ coverImageUrl: "" })}>Remove image</button>
            </div>}
          </div>
          <div>
            <Label>Activity gallery</Label>
            <p className="mt-1 text-xs text-muted-foreground">{draft.galleryUrls.length} of 6 photos · Add more views of this place.</p>
            <div className="mt-2"><GalleryUpload remaining={Math.max(0, 6 - draft.galleryUrls.length)} disabled={uploading} onPendingChange={setUploading} onUpload={(url) => setDraft((current) => ({ ...current, galleryUrls: [...current.galleryUrls, url] }))} /></div>
            {draft.galleryUrls.length > 6 && <p role="alert" className="mt-2 text-xs text-destructive">This older gallery has more than 6 photos. Remove the extras before saving.</p>}
            <div className="mt-3 flex flex-wrap gap-3">
              {draft.galleryUrls.map((url, index) => <div key={url} className="w-24">
                {/* Uploaded photos need the viewer's session while the draft is private. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={url} alt={`Activity photo ${index + 1}`} className="aspect-square w-full rounded-lg object-cover" />
                <button type="button" className="mt-1 text-xs underline" onClick={() => patch({ galleryUrls: draft.galleryUrls.filter((entry) => entry !== url) })}>Remove</button>
              </div>)}
            </div>
          </div>
          <div><Label htmlFor="studio-activity-map">Map link</Label><Input id="studio-activity-map" className="mt-2 h-11" type="url" value={draft.mapUrl} onChange={(event) => patch({ mapUrl: event.target.value })} placeholder="https://maps.google.com/…" /><MapPreview value={draft.mapUrl} /></div>
        </div>
        <SheetFooter className="flex-row border-t border-border bg-background px-5 py-4">
          <Button type="button" variant="outline" className="h-11 flex-1" disabled={uploading} onClick={onClose}>Cancel</Button>
          <Button type="button" className="h-11 flex-1 bg-lime font-semibold text-forest hover:bg-lime-deep" disabled={uploading} onClick={save}>Save activity</Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

function MapPreview({ value }: { value: string }) {
  let url: URL;
  try {
    url = new URL(value);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  } catch {
    return null;
  }
  const point = coordinatesFromMapUrl(value);
  const lat = point?.latitude ?? 0;
  const lon = point?.longitude ?? 0;
  const hasCoordinates = point !== null;
  const delta = 0.01;
  const bbox = [lon - delta, lat - delta, lon + delta, lat + delta].join(",");
  const embed = `https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(bbox)}&layer=mapnik&marker=${lat}%2C${lon}`;

  return (
    <div className="mt-3 overflow-hidden rounded-xl border border-border">
      {hasCoordinates && <iframe title="Activity map preview" src={embed} loading="lazy" referrerPolicy="no-referrer" className="h-44 w-full border-0" />}
      <div className="flex items-center justify-between gap-3 p-3">
        <p className="text-xs text-muted-foreground">{hasCoordinates ? "Approximate map preview" : "Preview unavailable for this link."}</p>
        <a href={url.href} target="_blank" rel="noopener noreferrer" className="text-xs font-semibold underline">Open map ↗</a>
      </div>
    </div>
  );
}
