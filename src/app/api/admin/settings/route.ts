import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { recordAdminAction } from "@/lib/audit";
import { getSuperAdminApiProfile } from "@/lib/permissions";
import { adminSettingsSchema } from "@/lib/validations";
import { getSiteSettings, writeSiteSettings } from "@/lib/settings";

export async function PATCH(request: Request) {
  const admin = await getSuperAdminApiProfile();
  if (!admin) {
    return NextResponse.json({ error: "SuperAdmin access required." }, { status: 403 });
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  const parsed = adminSettingsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Check the highlighted fields.",
        issues: parsed.error.issues.map((issue) => ({
          path: issue.path.join("."),
          message: issue.message,
        })),
      },
      { status: 400 },
    );
  }

  try {
    const previous = await getSiteSettings();
    await writeSiteSettings(parsed.data, admin.id);
    await recordAdminAction({
      admin,
      action: "settings.update",
      resourceType: "site_settings",
      description: "Updated public website settings.",
      previousValues: previous,
      updatedValues: parsed.data,
    });
    revalidatePath("/", "layout");
    revalidatePath("/leaderboard");
    revalidatePath("/admin/settings");
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Could not save website settings." },
      { status: 500 },
    );
  }
}
