import { getOptionalProfile } from "@/lib/auth";
import { getSavedTemplateCount, getTripCount } from "@/lib/saved-templates";

export async function GET() {
  const profile = await getOptionalProfile();
  if (!profile || profile.status !== "active") {
    return Response.json({ error: "Sign in to view saved templates." }, { status: 401 });
  }
  const [count, tripCount] = await Promise.all([
    getSavedTemplateCount(profile.id),
    getTripCount(profile.id),
  ]);
  return Response.json({ count, tripCount }, { headers: { "Cache-Control": "private, no-store" } });
}
