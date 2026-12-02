import type { Metadata } from "next";
import { DestinationForm } from "@/components/admin/destination-form";
import { requireSuperAdmin } from "@/lib/permissions";
import { getProvinces } from "@/db/queries";

export const metadata: Metadata = {
  title: "Create destination",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function CreateDestinationPage() {
  await requireSuperAdmin();
  const provinces = await getProvinces();

  return (
    <div className="space-y-5">
      <div>
        <p className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
          Destinations
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-[-0.035em]">Add a destination</h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Create the place first, then connect travel routes to it.
        </p>
      </div>
      <DestinationForm mode="create" provinces={provinces} />
    </div>
  );
}
