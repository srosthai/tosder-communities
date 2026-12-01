import { NextResponse } from "next/server";
import { and, eq, ne } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { destinations } from "@/db/schema";
import { recordAdminAction } from "@/lib/audit";
import { getSuperAdminApiProfile } from "@/lib/permissions";
import { destinationAdminSchema } from "@/lib/validations";
import { slugify } from "@/lib/utils";

function issues(error: { issues: Array<{ path: PropertyKey[]; message: string }> }) {
  return error.issues.map((issue) => ({
    path: issue.path.join("."),
    message: issue.message,
  }));
}

async function uniqueSlug(name: string, requested: string | undefined, excludeId?: string) {
  const base = slugify(requested || name) || `destination-${crypto.randomUUID().slice(0, 6)}`;
  const existing = await db
    .select({ id: destinations.id })
    .from(destinations)
    .where(
      excludeId
        ? and(eq(destinations.slug, base), ne(destinations.id, excludeId))
        : eq(destinations.slug, base),
    )
    .limit(1);
  return existing[0] ? `${base}-${crypto.randomUUID().slice(0, 6)}` : base;
}

export async function POST(request: Request) {
  const admin = await getSuperAdminApiProfile();
  if (!admin) {
    return NextResponse.json(
      { error: "SuperAdmin access required." },
      { status: 403 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  const parsed = destinationAdminSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Check the highlighted fields.", issues: issues(parsed.error) },
      { status: 400 },
    );
  }

  const input = parsed.data;
  try {
    const slug = await uniqueSlug(input.name, input.slug);
    const [created] = await db
      .insert(destinations)
      .values({
        name: input.name,
        slug,
        province: input.province,
        category: input.category,
        description: input.description,
        coverImageUrl: input.coverImageUrl,
        status: input.status,
        isFeatured: input.isFeatured,
        address: input.address || null,
        latitude: input.latitude || null,
        longitude: input.longitude || null,
        entranceFee:
          input.entranceFee === undefined ? null : input.entranceFee.toFixed(2),
        openingHours: input.openingHours || null,
        travelTips: input.travelTips || null,
        updatedAt: new Date(),
      })
      .returning();

    await recordAdminAction({
      admin,
      action: "destination.create",
      resourceType: "destination",
      resourceId: created.id,
      description: `Created destination “${created.name}” (${created.status}).`,
      updatedValues: input,
    });
    revalidatePath("/");
    revalidatePath("/explore");
    revalidatePath(`/destinations/${created.slug}`);
    revalidatePath("/admin/destinations");
    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Could not create the destination. Try again." },
      { status: 500 },
    );
  }
}
