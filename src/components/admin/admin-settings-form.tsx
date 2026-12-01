"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import type { SiteSettings } from "@/lib/settings";

export function AdminSettingsForm({ settings }: { settings: SiteSettings }) {
  const router = useRouter();
  const [form, setForm] = useState(settings);
  const [pending, setPending] = useState(false);

  const update = (patch: Partial<SiteSettings>) =>
    setForm((current) => ({ ...current, ...patch }));

  async function save() {
    setPending(true);
    try {
      const response = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await response.json().catch(() => null)) as {
        error?: string;
      } | null;
      if (!response.ok) {
        toast.error(data?.error ?? "Could not save settings.");
        return;
      }
      toast.success("Website settings saved.");
      router.refresh();
    } catch {
      toast.error("Network error. Try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <Tabs defaultValue="general">
      <TabsList className="h-9 rounded-lg">
        <TabsTrigger value="general" className="text-xs">General</TabsTrigger>
        <TabsTrigger value="platform" className="text-xs">Platform</TabsTrigger>
      </TabsList>

      <TabsContent value="general" className="mt-4">
        <section className="rounded-xl border border-border bg-card p-5">
          <h2 className="text-sm font-semibold">Public identity</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            These values are used in the public footer and available to the website
            shell.
          </p>
          <div className="mt-4 space-y-4">
            <div>
              <Label htmlFor="settings-site-name" className="mb-1.5 block text-xs">Website name</Label>
              <Input id="settings-site-name" value={form.siteName} onChange={(event) => update({ siteName: event.target.value })} className="h-10 border-border" />
            </div>
            <div>
              <Label htmlFor="settings-tagline" className="mb-1.5 block text-xs">Tagline</Label>
              <Input id="settings-tagline" value={form.tagline} onChange={(event) => update({ tagline: event.target.value })} className="h-10 border-border" />
            </div>
            <div>
              <Label htmlFor="settings-description" className="mb-1.5 block text-xs">Website description</Label>
              <Textarea id="settings-description" rows={3} value={form.description} onChange={(event) => update({ description: event.target.value })} className="min-h-20 border-border" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="settings-email" className="mb-1.5 block text-xs">Contact email</Label>
                <Input id="settings-email" type="email" value={form.contactEmail} onChange={(event) => update({ contactEmail: event.target.value })} className="h-10 border-border" />
              </div>
              <div>
                <Label htmlFor="settings-phone" className="mb-1.5 block text-xs">Contact phone</Label>
                <Input id="settings-phone" value={form.contactPhone} onChange={(event) => update({ contactPhone: event.target.value })} className="h-10 border-border" />
              </div>
              <div>
                <Label htmlFor="settings-language" className="mb-1.5 block text-xs">Default language</Label>
                <Input id="settings-language" value={form.defaultLanguage} onChange={(event) => update({ defaultLanguage: event.target.value })} className="h-10 border-border" />
              </div>
              <div>
                <Label htmlFor="settings-currency" className="mb-1.5 block text-xs">Default currency</Label>
                <Input id="settings-currency" value={form.defaultCurrency} onChange={(event) => update({ defaultCurrency: event.target.value })} className="h-10 border-border" />
              </div>
              <div>
                <Label htmlFor="settings-timezone" className="mb-1.5 block text-xs">Default timezone</Label>
                <Input id="settings-timezone" value={form.defaultTimezone} onChange={(event) => update({ defaultTimezone: event.target.value })} className="h-10 border-border" />
              </div>
            </div>
          </div>
        </section>
      </TabsContent>

      <TabsContent value="platform" className="mt-4">
        <section className="rounded-xl border border-border bg-card p-5">
          <h2 className="text-sm font-semibold">Platform controls</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Controls affect what members and guests can see or do. SuperAdmins always
            retain access to this portal.
          </p>
          <div className="mt-4 divide-y divide-border">
            {[
              {
                id: "publishing",
                label: "Allow new template publishing",
                description: "When off, creators can still save drafts but cannot publish them.",
                checked: form.publishingEnabled,
                onChange: (checked: boolean) => update({ publishingEnabled: checked }),
              },
              {
                id: "rankings",
                label: "Show public rankings",
                description: "When off, the public leaderboard is replaced by a respectful pause notice.",
                checked: form.rankingsEnabled,
                onChange: (checked: boolean) => update({ rankingsEnabled: checked }),
              },
              {
                id: "maintenance",
                label: "Maintenance mode",
                description: "Temporarily hides the public site. The SuperAdmin portal remains available.",
                checked: form.maintenanceMode,
                onChange: (checked: boolean) => update({ maintenanceMode: checked }),
              },
            ].map((item) => (
              <div key={item.id} className="flex items-start justify-between gap-6 py-4 first:pt-0 last:pb-0">
                <div>
                  <Label htmlFor={`settings-${item.id}`} className="text-sm font-medium">{item.label}</Label>
                  <p className="mt-1 max-w-xl text-xs leading-5 text-muted-foreground">{item.description}</p>
                </div>
                <Switch
                  id={`settings-${item.id}`}
                  checked={item.checked}
                  onCheckedChange={item.onChange}
                  className="mt-0.5 shrink-0"
                />
              </div>
            ))}
          </div>
        </section>
      </TabsContent>

      <div className="mt-4 flex justify-end">
        <Button
          onClick={save}
          disabled={pending}
          className="h-10 rounded-lg bg-primary px-4 font-semibold text-primary-foreground hover:opacity-90"
        >
          {pending ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
          Save settings
        </Button>
      </div>
    </Tabs>
  );
}
