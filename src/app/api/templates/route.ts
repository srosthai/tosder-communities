import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import {
  templateActivities,
  templateDays,
  templates,
  profiles,
} from "@/db/schema";
import { requireProfileForApi } from "@/lib/auth";
import { getSiteSettings } from "@/lib/settings";
import { slugify } from "@/lib/utils";
import { TEMPLATE_DRAFT_TITLE, templateDraftInputSchema, normalizeTemplateDraft } from "@/lib/template-draft";
import { templateInputSchema, type TemplateInput } from "@/lib/validations";
import { OFFICIAL_CREATOR_ID } from "@/lib/official-creator";

export async function POST(request: Request) {
  const profile = await requireProfileForApi();
  if (!profile) {
    return NextResponse.json({ error: "Sign in to create a template." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const isDraft =
    typeof body === "object" &&
    body !== null &&
    (body as { status?: unknown }).status === "draft";
  const official = typeof body === "object" && body !== null && (body as { official?: unknown }).official === true;
  if (official && profile.role !== "super_admin") {
    return NextResponse.json({ error: "SuperAdmin access required." }, { status: 403 });
  }

  let input: ReturnType<typeof normalizeTemplateDraft> | TemplateInput;
  if (isDraft) {
    const parsedDraft = templateDraftInputSchema.safeParse(body);
    if (!parsedDraft.success) {
      return NextResponse.json(
        {
          error: "Check the highlighted fields.",
          issues: parsedDraft.error.issues.map((issue) => ({
            path: issue.path.join("."),
            message: issue.message,
          })),
        },
        { status: 400 },
      );
    }
    input = normalizeTemplateDraft(parsedDraft.data);
  } else {
    const parsed = templateInputSchema.safeParse(body);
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
    input = parsed.data;
  }
  if (input.status === "published") {
    if (input.title === TEMPLATE_DRAFT_TITLE) {
      return NextResponse.json(
        { error: "Give your route a real title before publishing." },
        { status: 400 },
      );
    }
    const settings = await getSiteSettings();
    if (!settings.publishingEnabled) {
      return NextResponse.json(
        { error: "Publishing is temporarily disabled by the administrator. Save the route as a draft." },
        { status: 403 },
      );
    }
  }
  const slug = `${slugify(input.title) || "route"}-${crypto.randomUUID().slice(0, 6)}`;

  try {
    const result = await db.transaction(async (tx) => {
      if (official) {
        await tx.insert(profiles).values({ id: OFFICIAL_CREATOR_ID, displayName: "TosDer Account", bio: "Official routes from the TosDer team." }).onConflictDoNothing();
      }
      const [template] = await tx
        .insert(templates)
        .values({
          creatorId: official ? OFFICIAL_CREATOR_ID : profile.id,
          title: input.title,
          slug,
          description: input.description,
          province: input.province,
          category: input.category,
          coverImageUrl: input.coverImageUrl,
          estimatedBudget: input.estimatedBudget.toFixed(2),
          durationDays: input.days.length,
          status: input.status,
          publishedAt: input.status === "published" ? new Date() : null,
        })
        .returning({ id: templates.id, slug: templates.slug });

      for (const [dayIndex, day] of input.days.entries()) {
        const [dayRow] = await tx
          .insert(templateDays)
          .values({
            templateId: template.id,
            dayNumber: dayIndex + 1,
            title: day.title,
            description: day.description,
          })
          .returning({ id: templateDays.id });

        if (day.activities.length) await tx.insert(templateActivities).values(
          day.activities.map((activity, activityIndex) => ({
            templateDayId: dayRow.id,
            title: activity.title,
            activityType: activity.activityType,
            startTime: activity.startTime,
            endTime: activity.endTime,
            location: activity.location,
            destinationId: activity.destinationId ?? null,
            description: activity.description,
            timeLabel: activity.timeLabel,
            mapUrl: activity.mapUrl,
            coverImageUrl: activity.coverImageUrl,
            galleryUrls: activity.galleryUrls,
            estimatedCost: activity.estimatedCost.toFixed(2),
            sortOrder: activityIndex,
          })),
        );
      }

      return template;
    });

    revalidatePath("/");
    revalidatePath("/templates");
    revalidatePath("/my-trips");
    revalidatePath("/dashboard");
    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Could not save the template. Try again." },
      { status: 500 },
    );
  }
}
