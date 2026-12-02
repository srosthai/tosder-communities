import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { after } from "next/server";
import { TemplateDetailView } from "@/components/templates/detail/template-detail-view";
import { isDetailTab } from "@/components/templates/detail/types";
import { db } from "@/db";
import { templateViews } from "@/db/schema";
import { getOptionalProfile } from "@/lib/auth";
import {
  buildTripActivityStatusMap,
  getPublishedTemplates,
  getTemplateActivityStatus,
  getTemplateBySlug,
  getViewerTripForTemplate,
} from "@/db/queries";
import {
  normalizeActivityStatus,
  type ActivityStatus,
} from "@/lib/types";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const template = await getTemplateBySlug(slug);
  if (!template) return { title: "Template not found" };
  return {
    title: template.title,
    description: template.description,
    openGraph: {
      title: template.title,
      description: template.description,
      images: [{ url: template.coverImageUrl }],
    },
  };
}

export default async function TemplateDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ tab?: string | string[] }>;
}) {
  const { slug } = await params;
  const { tab } = await searchParams;
  const viewer = await getOptionalProfile();
  const viewerId = viewer?.id ?? null;
  const template = await getTemplateBySlug(slug, viewerId);
  if (!template) notFound();

  after(async () => {
    try {
      await db.insert(templateViews).values({
        templateId: template.id,
        userId: viewerId ?? null,
      });
    } catch (error) {
      console.error("Could not record template view", error);
    }
  });

  const related = await getPublishedTemplates(
    { province: template.province, excludeId: template.id, limit: 3 },
    viewerId,
  );

  const viewerTrip = viewer
    ? await getViewerTripForTemplate(viewer.id, template.id)
    : null;
  const statusMap = viewerTrip
    ? buildTripActivityStatusMap(viewerTrip.itineraryData)
    : null;

  const activityStatuses: Record<string, ActivityStatus> | null = statusMap
    ? Object.fromEntries(
        template.days.flatMap((day) =>
          day.activities.map((activity, index) => [
            activity.id,
            getTemplateActivityStatus(statusMap, {
              id: activity.id,
              dayNumber: day.dayNumber,
              sortOrder: index,
            }),
          ]),
        ),
      )
    : null;

  const tripActivities =
    viewerTrip?.itineraryData.days.flatMap((day) => day.activities) ?? [];
  const viewerTripSummary = viewerTrip
    ? {
        id: viewerTrip.id,
        title: viewerTrip.title,
        completed: tripActivities.filter(
          (activity) => normalizeActivityStatus(activity.status) === "completed",
        ).length,
        total: tripActivities.length,
      }
    : null;

  const requestedTab = Array.isArray(tab) ? tab[0] : tab;
  const initialTab = isDetailTab(requestedTab) ? requestedTab : "itinerary";
  const isOwner = viewer?.id === template.creatorId;

  return (
    <TemplateDetailView
      template={template}
      days={template.days}
      related={related}
      initialTab={initialTab}
      signedIn={Boolean(viewerId)}
      isOwner={isOwner}
      activityStatuses={activityStatuses}
      viewerTrip={viewerTripSummary}
    />
  );
}
