import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { templateUsageEvents, trips } from "@/db/schema";
import {
  findUsageEvent,
  getPublishedTemplateForCopy,
} from "@/db/queries";
import { requireProfileForApi } from "@/lib/auth";
import { rankingMonth } from "@/lib/utils";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const profile = await requireProfileForApi();
  if (!profile) {
    return NextResponse.json({ error: "Sign in to use this template." }, { status: 401 });
  }

  const { id } = await params;
  const source = await getPublishedTemplateForCopy(id);
  if (!source) {
    return NextResponse.json({ error: "Template not found." }, { status: 404 });
  }

  const month = rankingMonth();
  const existing = await findUsageEvent(id, profile.id, month);
  if (existing) {
    return NextResponse.json({
      tripId: existing.tripId,
      duplicate: true,
      message: "You already copied this template this month.",
    });
  }

  try {
    const tripId = await db.transaction(async (tx) => {
      const [trip] = await tx
        .insert(trips)
        .values({
          userId: profile.id,
          sourceTemplateId: source.template.id,
          sourceCreatorId: source.template.creatorId,
          title: `${source.template.title} — my trip`,
          itineraryData: source.snapshot,
        })
        .returning({ id: trips.id });

      if (source.template.creatorId !== profile.id) {
        const inserted = await tx
          .insert(templateUsageEvents)
          .values({
            templateId: source.template.id,
            creatorId: source.template.creatorId,
            userId: profile.id,
            tripId: trip.id,
            rankingMonth: month,
          })
          .onConflictDoNothing()
          .returning({ id: templateUsageEvents.id });

        if (inserted.length === 0) {
          throw new Error("DUPLICATE_USAGE");
        }
      }

      return trip.id;
    });

    revalidatePath("/my-trips");
    revalidatePath("/leaderboard");
    revalidatePath(`/templates/${source.template.slug}`);
    revalidatePath("/dashboard");
    return NextResponse.json({ tripId }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "DUPLICATE_USAGE") {
      const duplicate = await findUsageEvent(id, profile.id, month);
      if (duplicate) {
        return NextResponse.json({
          tripId: duplicate.tripId,
          duplicate: true,
        });
      }
    }
    console.error(error);
    return NextResponse.json(
      { error: "Could not copy this template. Try again." },
      { status: 500 },
    );
  }
}
