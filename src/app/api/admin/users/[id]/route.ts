import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { profiles } from "@/db/schema";
import { canRemoveSuperAdmin } from "@/db/admin-queries";
import { recordAdminAction } from "@/lib/audit";
import { getSuperAdminApiProfile, isSuperAdmin } from "@/lib/permissions";
import { adminUserActionSchema } from "@/lib/validations";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const admin = await getSuperAdminApiProfile();
  if (!admin) {
    return NextResponse.json({ error: "SuperAdmin access required." }, { status: 403 });
  }
  const { id } = await params;
  if (id === admin.id) {
    return NextResponse.json(
      { error: "You cannot suspend or change your own administrator account." },
      { status: 400 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  const parsed = adminUserActionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message ?? "Invalid action.",
        issues: parsed.error.issues.map((issue) => ({
          path: issue.path.join("."),
          message: issue.message,
        })),
      },
      { status: 400 },
    );
  }

  const [target] = await db
    .select()
    .from(profiles)
    .where(eq(profiles.id, id))
    .limit(1);
  if (!target) {
    return NextResponse.json({ error: "User not found." }, { status: 404 });
  }

  const action = parsed.data.action;
  if (
    (action === "suspend" || action === "remove_role") &&
    isSuperAdmin(target)
  ) {
    const canRemove = await canRemoveSuperAdmin(target.id);
    if (!canRemove) {
      return NextResponse.json(
        { error: "TosDer needs at least one active SuperAdmin." },
        { status: 400 },
      );
    }
  }

  const now = new Date();
  const updates: Partial<typeof profiles.$inferInsert> = { updatedAt: now };
  let description = "";
  if (action === "suspend") {
    updates.status = "suspended";
    updates.suspendedAt = now;
    updates.suspensionReason = parsed.data.reason ?? "Suspended by administrator";
    description = `Suspended ${target.displayName}.`;
  } else if (action === "reactivate") {
    updates.status = "active";
    updates.suspendedAt = null;
    updates.suspensionReason = null;
    description = `Reactivated ${target.displayName}.`;
  } else if (action === "set_role") {
    updates.role = "super_admin";
    description = `Granted SuperAdmin access to ${target.displayName}.`;
  } else {
    updates.role = "member";
    description = `Removed SuperAdmin access from ${target.displayName}.`;
  }

  try {
    const [updated] = await db
      .update(profiles)
      .set(updates)
      .where(eq(profiles.id, id))
      .returning();
    await recordAdminAction({
      admin,
      action: `user.${action}`,
      resourceType: "profile",
      resourceId: id,
      description,
      previousValues: { role: target.role, status: target.status },
      updatedValues: { role: updated.role, status: updated.status },
    });
    revalidatePath("/admin/users");
    revalidatePath(`/admin/users/${id}`);
    revalidatePath(`/creators/${id}`);
    return NextResponse.json({
      id: updated.id,
      role: updated.role,
      status: updated.status,
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Could not update this account. Try again." },
      { status: 500 },
    );
  }
}
