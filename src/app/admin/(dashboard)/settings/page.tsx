import type { Metadata } from "next";
import { AdminPageHeader } from "@/components/admin/admin-ui";
import { AdminSettingsForm } from "@/components/admin/admin-settings-form";
import { requireSuperAdmin } from "@/lib/permissions";
import { getSiteSettings } from "@/lib/settings";

export const metadata: Metadata = {
  title: "Website settings",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  await requireSuperAdmin();
  const settings = await getSiteSettings();

  return (
    <div className="space-y-5">
      <AdminPageHeader
        eyebrow="Website"
        title="Settings"
        description="Manage the public identity and platform toggles. Changes are stored in Neon and recorded in the admin audit trail."
      />
      <AdminSettingsForm settings={settings} />
    </div>
  );
}
