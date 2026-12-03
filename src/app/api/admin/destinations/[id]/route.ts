import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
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

async function findDestination(id: string) {
  const [destination] = await db
    .select()
    .from(destinations)
    .where(eq(destinations.id, id))
    .limit(1);
  return destination ?? null;
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const admin = await getSuperAdminApiProfile();
  if (!admin) {
    return NextResponse.json({ error: "SuperAdmin access required." }, { status: 403 });
  }
  const { id } = await params;
  const existing = await findDestination(id);
  if (!existing) {
    return NextResponse.json({ error: "Destination not found." }, { status: 404 });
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
  const base = slugify(input.slug || input.name) || existing.slug;
  const slug =
    base === existing.slug
      ? existing.slug
      : (
          await db
            .select({ id: destinations.id })
            .from(destinations)
            .where(eq(destinations.slug, base))
            .limit(1)
        )[0]
        ? `${base}-${crypto.randomUUID().slice(0, 6)}`
        : base;

  try {
    const [updated] = await db
      .update(destinations)
      .set({
        name: existing.code ? existing.name : input.name,
        slug: existing.code ? existing.slug : slug,
        province: existing.code ? existing.province : input.province,
        category: input.category,
        description: input.description,
        coverImageUrl: input.coverImageUrl,
        status: input.status,
        isFeatured: input.isFeatured,
        address: existing.code ? existing.address : input.address || null,
        latitude: existing.code ? existing.latitude : input.latitude || null,
        longitude: existing.code ? existing.longitude : input.longitude || null,
        entranceFee:
          input.entranceFee === undefined ? null : input.entranceFee.toFixed(2),
        openingHours: input.openingHours || null,
        travelTips: input.travelTips || null,
        updatedAt: new Date(),
      })
      .where(eq(destinations.id, id))
      .returning();

    await recordAdminAction({
      admin,
      action: "destination.update",
      resourceType: "destination",
      resourceId: id,
      description: `Updated destination “${updated.name}”.`,
      previousValues: existing,
      updatedValues: input,
    });
    revalidatePath("/");
    revalidatePath("/explore");
    revalidatePath(`/destinations/${existing.slug}`);
    revalidatePath(`/destinations/${updated.slug}`);
    revalidatePath("/admin/destinations");
    return NextResponse.json(updated);
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Could not update the destination. Try again." },
      { status: 500 },
    );
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const admin = await getSuperAdminApiProfile();
  if (!admin) {
    return NextResponse.json({ error: "SuperAdmin access required." }, { status: 403 });
  }
  const { id } = await params;
  const existing = await findDestination(id);
  if (!existing) {
    return NextResponse.json({ error: "Destination not found." }, { status: 404 });
  }

  try {
    await db.delete(destinations).where(eq(destinations.id, id));
    await recordAdminAction({
      admin,
      action: "destination.delete",
      resourceType: "destination",
      resourceId: id,
      description: `Deleted destination “${existing.name}”. Existing trips keep their snapshots.`,
      previousValues: existing,
    });
    revalidatePath("/");
    revalidatePath("/explore");
    revalidatePath(`/destinations/${existing.slug}`);
    revalidatePath("/admin/destinations");
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Could not delete the destination. Try again." },
      { status: 500 },
    );
  }
}
