import { NextResponse } from "next/server";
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
      const [template] = await tx
        .insert(templates)
        .values({
          creatorId: profile.id,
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

        await tx.insert(templateActivities).values(
          day.activities.map((activity, activityIndex) => ({
            templateDayId: dayRow.id,
            title: activity.title,
            activityType: activity.activityType,
            startTime: activity.startTime,
            endTime: activity.endTime,
            location: activity.location,
            destinationId: activity.destinationId ?? null,
            description: activity.description,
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
