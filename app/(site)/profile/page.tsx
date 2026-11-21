import type { Metadata } from "next";
import { Suspense } from "react";
import { ProfileView } from "@/components/profile/profile-view";
import { creators } from "@/lib/data";

export const metadata: Metadata = {
  title: "Profile",
  description: "Your routes, saves, and creator profile on TosDer.",
};

async function ProfileContent({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const tabParam = Array.isArray(params.tab) ? params.tab[0] : params.tab;
  const publishedParam = Array.isArray(params.published)
    ? params.published[0]
    : params.published;
  const creator =
    creators.find((item) => item.id === "dara-lim") ?? creators[0];

  return (
    <ProfileView
      creator={creator}
      isOwner
      initialTab={tabParam === "saved" ? "saved" : "routes"}
      showPublishedToast={publishedParam === "1"}
    />
  );
}

function ProfileFallback() {
  return (
    <div className="mx-auto w-full max-w-[1240px] px-5 pb-24 pt-6 sm:px-8">
      <div className="h-[190px] animate-pulse rounded-[24px] bg-sand-deep sm:h-[240px]" />
      <div className="-mt-10 flex items-end gap-4 px-3">
        <div className="size-20 animate-pulse rounded-full border-4 border-sand bg-sand-deep sm:size-24" />
        <div className="space-y-3 pb-2">
          <div className="h-5 w-32 animate-pulse rounded bg-sand-deep" />
          <div className="h-8 w-44 animate-pulse rounded bg-sand-deep" />
        </div>
      </div>
      <div className="mt-10 h-24 animate-pulse rounded-xl bg-white" />
    </div>
  );
}

export default function ProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  return (
    <Suspense fallback={<ProfileFallback />}>
      <ProfileContent searchParams={searchParams} />
    </Suspense>
  );
}
