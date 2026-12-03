import { TemplateBuilder } from "@/features/templates/template-builder";
import { getDestinations, getProvinces } from "@/db/queries";
import { requireSuperAdmin } from "@/lib/permissions";
import { OFFICIAL_CREATOR_ID } from "@/lib/official-creator";

export const dynamic = "force-dynamic";

export default async function CreateOfficialTemplate() {
  await requireSuperAdmin();
  const [provinces, destinations] = await Promise.all([getProvinces(), getDestinations({})]);
  return <TemplateBuilder mode="create" official provinces={provinces}
    destinations={destinations.map((item) => ({
      id: item.id, name: item.name, province: item.province, category: item.category,
      coverImageUrl: item.coverImageUrl, address: item.address,
      latitude: item.latitude === null ? null : Number(item.latitude),
      longitude: item.longitude === null ? null : Number(item.longitude),
    }))}
    creator={{ id: OFFICIAL_CREATOR_ID, name: "TosDer Account" }} />;
}
