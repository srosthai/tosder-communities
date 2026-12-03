import { NextResponse } from "next/server";
import { and, eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import {
  templateActivities,
  templateDays,
  templates,
} from "@/db/schema";
import { requireProfileForApi } from "@/lib/auth";
import { getSiteSettings } from "@/lib/settings";
import { slugify } from "@/lib/utils";
import { TEMPLATE_DRAFT_TITLE, templateDraftInputSchema, normalizeTemplateDraft } from "@/lib/template-draft";
import { templateInputSchema, type TemplateInput } from "@/lib/validations";
import { OFFICIAL_CREATOR_ID } from "@/lib/official-creator";

async function findOwnedTemplate(id: string, creatorId: string, isAdmin: boolean) {
  const [template] = await db
    .select()
    .from(templates)
    .where(and(eq(templates.id, id), isAdmin ? sql`${templates.creatorId} in (${creatorId}, ${OFFICIAL_CREATOR_ID})` : eq(templates.creatorId, creatorId)))
    .limit(1);
  return template ?? null;
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const profile = await requireProfileForApi();
  if (!profile) {
    return NextResponse.json({ error: "Sign in to edit a template." }, { status: 401 });
  }

  const { id } = await params;
  const existing = await findOwnedTemplate(id, profile.id, profile.role === "super_admin");
  if (!existing) {
    return NextResponse.json({ error: "Template not found." }, { status: 404 });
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

  const nextSlug =
    input.status === "published" &&
    existing.status !== "published" &&
    existing.slug.startsWith("route-")
      ? `${slugify(input.title) || "route"}-${crypto.randomUUID().slice(0, 6)}`
      : existing.slug;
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
  try {
    await db.transaction(async (tx) => {
      await tx
        .update(templates)
        .set({
          title: input.title,
          slug: nextSlug,
          description: input.description,
          province: input.province,
          category: input.category,
          coverImageUrl: input.coverImageUrl,
          estimatedBudget: input.estimatedBudget.toFixed(2),
          durationDays: input.days.length,
          status: input.status,
          publishedAt:
            input.status === "published"
              ? existing.publishedAt ?? new Date()
              : existing.publishedAt,
          updatedAt: new Date(),
        })
        .where(and(eq(templates.id, id), eq(templates.creatorId, existing.creatorId)));

      await tx.delete(templateDays).where(eq(templateDays.templateId, id));

      for (const [dayIndex, day] of input.days.entries()) {
        const [dayRow] = await tx
          .insert(templateDays)
          .values({
            templateId: id,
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
    });

    revalidatePath("/");
    revalidatePath("/templates");
    revalidatePath(`/templates/${existing.slug}`);
    if (nextSlug !== existing.slug) {
      revalidatePath(`/templates/${nextSlug}`);
    }
    revalidatePath("/my-trips");
    revalidatePath("/dashboard");
    return NextResponse.json({ id, slug: nextSlug });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Could not update the template. Try again." },
      { status: 500 },
    );
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const profile = await requireProfileForApi();
  if (!profile) {
    return NextResponse.json({ error: "Sign in to delete a template." }, { status: 401 });
  }

  const { id } = await params;
  const existing = await findOwnedTemplate(id, profile.id, profile.role === "super_admin");
  if (!existing) {
    return NextResponse.json({ error: "Template not found." }, { status: 404 });
  }

  try {
    await db
      .delete(templates)
      .where(and(eq(templates.id, id), eq(templates.creatorId, existing.creatorId)));

    revalidatePath("/");
    revalidatePath("/templates");
    revalidatePath("/my-trips");
    revalidatePath("/dashboard");
    revalidatePath(`/templates/${existing.slug}`);
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Could not delete the template. Try again." },
      { status: 500 },
    );
  }
}
