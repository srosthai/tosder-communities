import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DestinationForm } from "@/components/admin/destination-form";
import { requireSuperAdmin } from "@/lib/permissions";
import { getAdminDestinationById } from "@/db/admin-queries";
import { getProvinces } from "@/db/queries";

export const metadata: Metadata = {
  title: "Edit destination",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function EditDestinationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireSuperAdmin();
  const { id } = await params;
  const destination = await getAdminDestinationById(id);
  if (!destination) notFound();
  const provinces = await getProvinces();

  return (
    <div className="space-y-5">
      <div>
        <p className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
          Destinations
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-[-0.035em]">Edit {destination.name}</h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          {destination.code
            ? "Province name, boundary, capital, and census figures stay fixed. You can still edit the public copy and publication status."
            : "Changes to a published destination are reflected on the public atlas."}
        </p>
      </div>
      <DestinationForm
        mode="edit"
        provinces={provinces}
        initial={{
          id: destination.id,
          name: destination.name,
          slug: destination.slug,
          province: destination.province,
          category: destination.category,
          description: destination.description,
          coverImageUrl: destination.coverImageUrl,
          status: destination.status,
          isFeatured: destination.isFeatured,
          address: destination.address,
          latitude: destination.latitude,
          longitude: destination.longitude,
          entranceFee: destination.entranceFee,
          openingHours: destination.openingHours,
          travelTips: destination.travelTips,
          code: destination.code,
          nameKm: destination.nameKm,
          capital: destination.capital,
          region: destination.region,
          areaKm2: destination.areaKm2,
          population: destination.population,
          populationYear: destination.populationYear,
          borders: destination.borders,
        }}
      />
    </div>
  );
}
