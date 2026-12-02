import "server-only";
import { db } from "@/db";
import { adminActivityLogs } from "@/db/schema";
import type { Profile } from "@/db/schema";

export async function recordAdminAction({
  admin,
  action,
  resourceType,
  resourceId,
  description,
  previousValues,
  updatedValues,
}: {
  admin: Profile;
  action: string;
  resourceType: string;
  resourceId?: string | null;
  description: string;
  previousValues?: unknown;
  updatedValues?: unknown;
}) {
  try {
    await db.insert(adminActivityLogs).values({
      adminId: admin.id,
      adminName: admin.displayName,
      action,
      resourceType,
      resourceId: resourceId ?? null,
      description,
      previousValues: previousValues ?? null,
      updatedValues: updatedValues ?? null,
    });
  } catch (error) {
    console.error("Could not write admin audit log", error);
  }
}
