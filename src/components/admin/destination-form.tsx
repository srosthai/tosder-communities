"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, ImageIcon, Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { SelectField } from "@/components/ui/select-field";
import { Checkbox } from "@/components/ui/checkbox";
import { TRAVEL_CATEGORIES, type TravelCategory } from "@/lib/types";
import { ProvinceAtlasMap } from "@/components/maps/province-atlas-map";
import { CoverMedia } from "@/components/shared/cover-media";
import { PhotoUpload } from "@/components/shared/photo-upload";

type DestinationRecord = {
  id: string;
  name: string;
  slug: string;
  province: string;
  category: TravelCategory;
  description: string;
  coverImageUrl: string;
  status: "draft" | "published" | "archived";
  isFeatured: boolean;
  address: string | null;
  latitude: string | null;
  longitude: string | null;
  entranceFee: string | null;
  openingHours: string | null;
  travelTips: string | null;
  code?: string | null;
  nameKm?: string | null;
  capital?: string | null;
  region?: string | null;
  areaKm2?: number | null;
  population?: number | null;
  populationYear?: number | null;
  borders?: string[] | null;
};

export function DestinationForm({
  mode,
  initial,
  provinces,
}: {
  mode: "create" | "edit";
  initial?: DestinationRecord | null;
  provinces: string[];
}) {
  const router = useRouter();
  const [form, setForm] = useState({
    name: initial?.name ?? "",
    slug: initial?.slug ?? "",
    province: initial?.province ?? "",
    category: (initial?.category ?? "Temples") as TravelCategory,
    description: initial?.description ?? "",
    coverImageUrl: initial?.coverImageUrl ?? "",
    status: (initial?.status ?? "draft") as "draft" | "published" | "archived",
    isFeatured: initial?.isFeatured ?? false,
    address: initial?.address ?? "",
    latitude: initial?.latitude ?? "",
    longitude: initial?.longitude ?? "",
    entranceFee: initial?.entranceFee ?? "",
    openingHours: initial?.openingHours ?? "",
    travelTips: initial?.travelTips ?? "",
  });
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [issues, setIssues] = useState<Array<{ path: string; message: string }>>([]);

  const locked = Boolean(initial?.code);
  const update = (patch: Partial<typeof form>) =>
    setForm((current) => ({ ...current, ...patch }));

  async function submit() {
    setPending(true);
    setError("");
    setIssues([]);
    try {
      const response = await fetch(
        mode === "edit" && initial
          ? `/api/admin/destinations/${initial.id}`
          : "/api/admin/destinations",
        {
          method: mode === "edit" ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...form,
            entranceFee: form.entranceFee === "" ? undefined : Number(form.entranceFee),
          }),
        },
      );
      if (response.status === 403) {
        router.push("/admin/access-denied");
        return;
      }
      const data = (await response.json().catch(() => null)) as {
        error?: string;
        issues?: Array<{ path: string; message: string }>;
      } | null;
      if (!response.ok) {
        setError(data?.error ?? "Could not save the destination.");
        setIssues(data?.issues ?? []);
        toast.error(data?.error ?? "Could not save the destination.");
        return;
      }
      toast.success(mode === "edit" ? "Destination updated." : "Destination created.");
      router.push("/admin/destinations");
      router.refresh();
    } catch {
      setError("Network error. Try again.");
      toast.error("Network error. Try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div className="space-y-4">
        {error && (
          <div className="rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">
            <p>{error}</p>
            {issues.length > 0 && (
              <ul className="mt-1.5 list-disc pl-5 text-xs">
                {issues.slice(0, 6).map((issue) => (
                  <li key={`${issue.path}-${issue.message}`}>{issue.path}: {issue.message}</li>
                ))}
              </ul>
            )}
          </div>
        )}

        {locked && initial?.slug ? (
          <section className="overflow-hidden rounded-xl border border-border bg-card">
            <div className="h-72">
              <ProvinceAtlasMap highlightSlug={initial.slug} className="h-full" />
            </div>
            <dl className="grid gap-3 border-t border-border p-4 sm:grid-cols-3">
              {[
                ["Khmer", initial.nameKm],
                ["Capital", initial.capital],
                ["Region", initial.region],
                ["Map code", initial.code],
                ["Area", initial.areaKm2 ? `${initial.areaKm2.toLocaleString("en-US")} km²` : null],
                ["Population", initial.population ? `${initial.population.toLocaleString("en-US")} · ${initial.populationYear ?? 2019}` : null],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt className="text-[0.62rem] font-semibold uppercase tracking-[0.12em] text-muted-foreground">{label}</dt>
                  <dd className="mt-1 text-sm font-semibold">{value || "—"}</dd>
                </div>
              ))}
              <div className="sm:col-span-3">
                <dt className="text-[0.62rem] font-semibold uppercase tracking-[0.12em] text-muted-foreground">Borders</dt>
                <dd className="mt-1 text-sm">{initial.borders?.join(", ") || "—"}</dd>
              </div>
            </dl>
          </section>
        ) : null}

        <section className="rounded-xl border border-border bg-card p-5">
          <h2 className="text-sm font-semibold">{locked ? "Province copy" : "Destination information"}</h2>
          <p className="mt-1 text-xs text-muted-foreground">The core content shown on the public destination page.</p>
          <div className="mt-4 space-y-4">
            <div>
              <Label htmlFor="destination-name" className="mb-1.5 block text-xs">Name *</Label>
              <Input id="destination-name" value={form.name} onChange={(event) => update({ name: event.target.value })} readOnly={locked} className="h-11 border-border" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="destination-slug" className="mb-1.5 block text-xs">Slug</Label>
                <Input id="destination-slug" value={form.slug} onChange={(event) => update({ slug: event.target.value })} readOnly={locked} placeholder="Generated from the name if empty" className="h-11 border-border" />
              </div>
              <div>
                <Label htmlFor="destination-province" className="mb-1.5 block text-xs">Province *</Label>
                <SelectField
                  id="destination-province"
                  value={form.province}
                  onValueChange={(value) => update({ province: value })}
                  options={provinces.map((province) => ({ value: province, label: province }))}
                  placeholder="Choose a province"
                  ariaLabel="Province"
                  className="border-border bg-background"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="destination-description" className="mb-1.5 block text-xs">Description *</Label>
              <Textarea id="destination-description" value={form.description} onChange={(event) => update({ description: event.target.value })} rows={5} className="min-h-28 border-border" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="destination-category" className="mb-1.5 block text-xs">Category *</Label>
                <SelectField
                  id="destination-category"
                  value={form.category}
                  onValueChange={(value) => update({ category: value as TravelCategory })}
                  options={TRAVEL_CATEGORIES.map((category) => ({ value: category, label: category }))}
                  ariaLabel="Category"
                  className="border-border bg-background"
                />
              </div>
              <div>
                <Label htmlFor="destination-status" className="mb-1.5 block text-xs">Publication status *</Label>
                <SelectField
                  id="destination-status"
                  value={form.status}
                  onValueChange={(value) => update({ status: value as typeof form.status })}
                  options={[
                    { value: "draft", label: "Draft" },
                    { value: "published", label: "Published" },
                    { value: "archived", label: "Archived" },
                  ]}
                  ariaLabel="Publication status"
                  className="border-border bg-background"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="destination-cover" className="mb-1.5 block text-xs">Cover photo *</Label>
              <PhotoUpload onUpload={(coverImageUrl) => update({ coverImageUrl })} label="Upload cover photo" />
              <Label htmlFor="destination-cover" className="mb-1.5 mt-3 block text-xs">Or use an image URL</Label>
              <Input id="destination-cover" value={form.coverImageUrl} onChange={(event) => update({ coverImageUrl: event.target.value })} className="h-11 border-border" />
            </div>
            <label className="flex items-center gap-2 text-xs text-muted-foreground">
              <Checkbox checked={form.isFeatured} onCheckedChange={(checked) => update({ isFeatured: checked === true })} />
              Feature this destination
            </label>
          </div>
        </section>

        <section className="rounded-xl border border-border bg-card p-5">
          <h2 className="text-sm font-semibold">Practical details</h2>
          <p className="mt-1 text-xs text-muted-foreground">Optional but useful for travelers.</p>
          <div className="mt-4 space-y-4">
            <div>
              <Label htmlFor="destination-address" className="mb-1.5 block text-xs">Address or location</Label>
              <Input id="destination-address" value={form.address} onChange={(event) => update({ address: event.target.value })} className="h-11 border-border" />
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <Label htmlFor="destination-lat" className="mb-1.5 block text-xs">Latitude</Label>
                <Input id="destination-lat" value={form.latitude} onChange={(event) => update({ latitude: event.target.value })} className="h-11 border-border" />
              </div>
              <div>
                <Label htmlFor="destination-lng" className="mb-1.5 block text-xs">Longitude</Label>
                <Input id="destination-lng" value={form.longitude} onChange={(event) => update({ longitude: event.target.value })} className="h-11 border-border" />
              </div>
              <div>
                <Label htmlFor="destination-fee" className="mb-1.5 block text-xs">Entrance fee (USD)</Label>
                <Input id="destination-fee" type="number" min={0} value={form.entranceFee} onChange={(event) => update({ entranceFee: event.target.value })} className="h-11 border-border" />
              </div>
            </div>
            <div>
              <Label htmlFor="destination-hours" className="mb-1.5 block text-xs">Opening hours</Label>
              <Input id="destination-hours" value={form.openingHours} onChange={(event) => update({ openingHours: event.target.value })} className="h-11 border-border" />
            </div>
            <div>
              <Label htmlFor="destination-tips" className="mb-1.5 block text-xs">Travel tips</Label>
              <Textarea id="destination-tips" value={form.travelTips} onChange={(event) => update({ travelTips: event.target.value })} rows={3} className="min-h-20 border-border" />
            </div>
          </div>
        </section>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4">
          <Link href="/admin/destinations" className="inline-flex h-9 items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground">
            <ArrowLeft className="size-3.5" />
            Cancel
          </Link>
          <Button
            onClick={submit}
            disabled={pending}
            className="h-11 rounded-lg bg-primary px-4 font-semibold text-primary-foreground hover:opacity-90"
          >
            {pending ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
            {mode === "edit" ? "Save destination" : "Create destination"}
          </Button>
        </div>
      </div>

      <aside className="space-y-3 lg:sticky lg:top-24">
        <div className="overflow-hidden rounded-xl border border-border bg-card">
          <div className="relative aspect-[4/3] bg-muted">
            {form.coverImageUrl ? (
              <CoverMedia src={form.coverImageUrl} alt="" sizes="300px" />
            ) : (
              <div className="flex size-full items-center justify-center text-muted-foreground">
                <ImageIcon className="size-6" />
              </div>
            )}
            <span className="absolute left-2.5 top-2.5 rounded bg-background/90 px-2 py-1 text-[0.65rem] font-semibold">
              {form.category}
            </span>
          </div>
          <div className="p-4">
            <p className="text-xs font-medium text-muted-foreground">{form.province || "Province"}</p>
            <h3 className="mt-1 text-base font-semibold">{form.name || "Destination name"}</h3>
            <p className="mt-2 line-clamp-3 text-xs leading-5 text-muted-foreground">
              {form.description || "Description preview."}
            </p>
            <div className="mt-3 flex items-center justify-between border-t border-border pt-3 text-[0.68rem] text-muted-foreground">
              <span>{form.status}</span>
              <span>{form.isFeatured ? "Featured" : "Standard"}</span>
            </div>
          </div>
        </div>
        <p className="rounded-lg border border-border bg-muted/30 p-3 text-[0.68rem] leading-5 text-muted-foreground">
          Published destinations appear in public discovery. Draft and archived
          destinations stay hidden.
        </p>
      </aside>
    </div>
  );
}
