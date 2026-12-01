import type { Metadata } from "next";
import { TemplateBuilder } from "@/features/templates/template-builder";
import { requireProfile } from "@/lib/auth";
import { getDestinations, getProvinces } from "@/db/queries";

export const metadata: Metadata = {
  title: "Create a travel template",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function CreateTemplatePage() {
  const profile = await requireProfile();
  const [provinces, destinations] = await Promise.all([
    getProvinces(),
    getDestinations({}),
  ]);

  return (
    <div className="mx-auto w-full max-w-[1320px] px-4 pb-10 pt-6 sm:px-6 sm:pt-8 lg:px-8">
      <TemplateBuilder
        mode="create"
        provinces={provinces}
        destinations={destinations.map((destination) => ({
          id: destination.id,
          name: destination.name,
          province: destination.province,
          category: destination.category,
          coverImageUrl: destination.coverImageUrl,
          address: destination.address,
          latitude:
            destination.latitude === null ? null : Number(destination.latitude),
          longitude:
            destination.longitude === null ? null : Number(destination.longitude),
        }))}
        creator={{
          id: profile.id,
          name: profile.displayName,
          avatarUrl: profile.avatarUrl,
        }}
      />
    </div>
  );
}
