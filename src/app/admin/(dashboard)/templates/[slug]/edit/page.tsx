import { notFound } from "next/navigation";
import { TemplateBuilder } from "@/features/templates/template-builder";
import { getDestinations, getProvinces, getTemplateForEdit } from "@/db/queries";
import { requireSuperAdmin } from "@/lib/permissions";
import { OFFICIAL_CREATOR_ID } from "@/lib/official-creator";

export const dynamic = "force-dynamic";

export default async function EditOfficialTemplate({ params }: { params: Promise<{ slug: string }> }) {
  await requireSuperAdmin();
  const { slug } = await params;
  const [initialData, provinces, destinations] = await Promise.all([
    getTemplateForEdit(slug, OFFICIAL_CREATOR_ID), getProvinces(), getDestinations({}),
  ]);
  if (!initialData) notFound();
  return <TemplateBuilder mode="edit" official initialData={initialData} provinces={provinces}
    destinations={destinations.map((item) => ({
      id: item.id, name: item.name, province: item.province, category: item.category,
      coverImageUrl: item.coverImageUrl, address: item.address,
      latitude: item.latitude === null ? null : Number(item.latitude),
      longitude: item.longitude === null ? null : Number(item.longitude),
    }))}
    creator={{ id: OFFICIAL_CREATOR_ID, name: "TosDer Account" }} />;
}
