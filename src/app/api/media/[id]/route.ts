import { GetObjectCommand, HeadObjectCommand } from "@aws-sdk/client-s3";
import { and, eq, or, sql } from "drizzle-orm";
import { db } from "@/db";
import { destinations, templates, templateDays, templateActivities } from "@/db/schema";
import { getOptionalProfile } from "@/lib/auth";
import { getR2, mediaOwner } from "@/lib/r2";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) {
    return new Response(null, { status: 404 });
  }
  const url = `/api/media/${id}`;
  try {
    const { client, bucket } = getR2();
    const key = `images/${id}`;
    const [publicDestinations, publicTemplates, publicActivities] = await Promise.all([
      db.select({ id: destinations.id }).from(destinations).where(and(eq(destinations.coverImageUrl, url), eq(destinations.status, "published"))).limit(1),
      db.select({ id: templates.id }).from(templates).where(and(eq(templates.coverImageUrl, url), eq(templates.status, "published"))).limit(1),
      db.select({ id: templateActivities.id }).from(templateActivities).innerJoin(templateDays, eq(templateActivities.templateDayId, templateDays.id)).innerJoin(templates, eq(templateDays.templateId, templates.id)).where(and(eq(templates.status, "published"), or(eq(templateActivities.coverImageUrl, url), sql`${templateActivities.galleryUrls} @> ${JSON.stringify([url])}::jsonb`))).limit(1),
    ]);
    const isPublic = publicDestinations.length > 0 || publicTemplates.length > 0 || publicActivities.length > 0;
    if (!isPublic) {
      const [profile, metadata] = await Promise.all([
        getOptionalProfile(),
        client.send(new HeadObjectCommand({ Bucket: bucket, Key: key })),
      ]);
      if (!profile || profile.status !== "active" || (metadata.Metadata?.owner !== mediaOwner(profile.id) && profile.role !== "super_admin")) {
        return new Response(null, { status: 404 });
      }
    }
    const object = await client.send(new GetObjectCommand({ Bucket: bucket, Key: key }));
    if (!object.Body) return new Response(null, { status: 404 });
    const bytes = await object.Body.transformToByteArray();
    const headers: Record<string, string> = {
      "Content-Type": object.ContentType ?? "application/octet-stream",
      "Cache-Control": isPublic ? "public, max-age=31536000, immutable" : "private, max-age=300",
      "X-Content-Type-Options": "nosniff",
    };
    return new Response(Uint8Array.from(bytes).buffer, { headers });
  } catch {
    return new Response(null, { status: 404 });
  }
}
