import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { trips } from "@/db/schema";
import { getTripById } from "@/db/queries";
import { requireProfileForApi } from "@/lib/auth";
import { tripInputSchema } from "@/lib/validations";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const profile = await requireProfileForApi();
  if (!profile) {
    return NextResponse.json({ error: "Sign in to edit this trip." }, { status: 401 });
  }
  const { id } = await params;
  const trip = await getTripById(id, profile.id);
  if (!trip) {
    return NextResponse.json({ error: "Trip not found." }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  const parsed = tripInputSchema.safeParse(body);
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

  const input = parsed.data;
  const existingDays = trip.itineraryData.days;
  const notes = input.notes ?? trip.itineraryData.notes;
  const itineraryData = {
    ...trip.itineraryData,
    version: 1 as const,
    ...(notes !== undefined ? { notes } : {}),
    days: input.days.map((day, dayIndex) => ({
      dayNumber: dayIndex + 1,
      title: day.title,
      description: day.description,
      activities: day.activities.map((activity, activityIndex) => {
        const existing = existingDays[dayIndex]?.activities[activityIndex];
        const costUnknown =
          activity.costUnknown ?? existing?.costUnknown ?? false;
        return {
          title: activity.title,
          activityType: activity.activityType,
          startTime: activity.startTime,
          endTime: activity.endTime,
          location: activity.location,
          destinationId: activity.destinationId ?? null,
          description: activity.description,
          estimatedCost: costUnknown ? 0 : activity.estimatedCost,
          costUnknown,
          sortOrder: activityIndex,
          status: activity.status ?? existing?.status ?? "planned",
          sourceActivityId:
            activity.sourceActivityId ?? existing?.sourceActivityId ?? null,
          mapUrl: activity.mapUrl,
          coverImageUrl: activity.coverImageUrl,
          galleryUrls: activity.galleryUrls,
          timeLabel: activity.timeLabel,
        };
      }),
    })),
  };

  try {
    await db
      .update(trips)
      .set({
        title: input.title,
        startDate: input.startDate || null,
        itineraryData,
        updatedAt: new Date(),
      })
      .where(and(eq(trips.id, id), eq(trips.userId, profile.id)));

    revalidatePath("/my-trips");
    revalidatePath(`/my-trips/${id}`);
    return NextResponse.json({ id });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Could not save this trip. Try again." },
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
    return NextResponse.json({ error: "Sign in to delete this trip." }, { status: 401 });
  }
  const { id } = await params;
  const trip = await getTripById(id, profile.id);
  if (!trip) {
    return NextResponse.json({ error: "Trip not found." }, { status: 404 });
  }

  try {
    await db
      .delete(trips)
      .where(and(eq(trips.id, id), eq(trips.userId, profile.id)));
    revalidatePath("/my-trips");
    revalidatePath("/leaderboard");
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Could not delete this trip. Try again." },
      { status: 500 },
    );
  }
}
