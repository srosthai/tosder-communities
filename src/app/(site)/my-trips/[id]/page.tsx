import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TripWorkspace } from "@/features/trips/trip-editor";
import {
  isWorkspaceTab,
  type WorkspaceTab,
} from "@/features/trips/workspace/types";
import { requireProfile } from "@/lib/auth";
import { getTripWorkspace } from "@/db/queries";

export const metadata: Metadata = {
  title: "My trip",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function TripPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const profile = await requireProfile();
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const trip = await getTripWorkspace(id, profile.id);
  if (!trip) notFound();

  const requestedTab = Array.isArray(query.tab) ? query.tab[0] : query.tab;
  const initialTab: WorkspaceTab = isWorkspaceTab(requestedTab)
    ? requestedTab
    : "itinerary";

  return (
    <div className="mx-auto w-full max-w-[1320px] px-4 pb-6 pt-5 sm:px-6 sm:pt-6 lg:px-8">
      <TripWorkspace
        initialTab={initialTab}
        trip={{
          id: trip.id,
          title: trip.title,
          startDate: trip.startDate,
          itineraryData: trip.itineraryData,
          sourceTemplate: trip.sourceTemplate,
          destinations: trip.destinations,
        }}
      />
    </div>
  );
}
