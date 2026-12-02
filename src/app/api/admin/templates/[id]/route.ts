import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { templates } from "@/db/schema";
import { recordAdminAction } from "@/lib/audit";
import { getSuperAdminApiProfile } from "@/lib/permissions";
import { adminTemplateModerationSchema } from "@/lib/validations";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const admin = await getSuperAdminApiProfile();
  if (!admin) {
    return NextResponse.json({ error: "SuperAdmin access required." }, { status: 403 });
  }
  const { id } = await params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  const parsed = adminTemplateModerationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid moderation action." },
      { status: 400 },
    );
  }
  if (parsed.data.status === "draft" && !parsed.data.reason?.trim()) {
    return NextResponse.json(
      { error: "Add a moderation reason before unpublishing a route." },
      { status: 400 },
    );
  }

  const [existing] = await db
    .select()
    .from(templates)
    .where(eq(templates.id, id))
    .limit(1);
  if (!existing) {
    return NextResponse.json({ error: "Template not found." }, { status: 404 });
  }

  const now = new Date();
  try {
    const [updated] = await db
      .update(templates)
      .set({
        status: parsed.data.status,
        moderationReason:
          parsed.data.status === "draft"
            ? parsed.data.reason?.trim() ?? null
            : null,
        moderatedBy: admin.id,
        moderatedAt: now,
        publishedAt:
          parsed.data.status === "published"
            ? existing.publishedAt ?? now
            : existing.publishedAt,
        updatedAt: now,
      })
      .where(eq(templates.id, id))
      .returning();

    await recordAdminAction({
      admin,
      action:
        parsed.data.status === "draft" ? "template.unpublish" : "template.publish",
      resourceType: "template",
      resourceId: id,
      description:
        parsed.data.status === "draft"
          ? `Unpublished “${existing.title}”: ${parsed.data.reason}`
          : `Restored “${existing.title}” to public discovery.`,
      previousValues: { status: existing.status },
      updatedValues: {
        status: updated.status,
        moderationReason: updated.moderationReason,
      },
    });

    revalidatePath("/");
    revalidatePath("/templates");
    revalidatePath(`/templates/${existing.slug}`);
    revalidatePath("/admin/templates");
    return NextResponse.json({
      id: updated.id,
      status: updated.status,
      moderationReason: updated.moderationReason,
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Could not moderate this template. Try again." },
      { status: 500 },
    );
  }
}
