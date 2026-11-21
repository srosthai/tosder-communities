import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ProfileView } from "@/components/profile/profile-view";
import { creators } from "@/lib/data";

export function generateStaticParams() {
  return creators.map((creator) => ({ id: creator.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const creator = creators.find((item) => item.id === id);
  if (!creator) return { title: "Traveler not found" };
  return {
    title: creator.name,
    description: `${creator.name}'s Cambodia travel routes on TosDer.`,
  };
}

async function UserContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const creator = creators.find((item) => item.id === id);
  if (!creator) notFound();

  return <ProfileView creator={creator} isOwner={false} />;
}

function UserFallback() {
  return (
    <div className="mx-auto w-full max-w-[1240px] px-5 pb-24 pt-6 sm:px-8">
      <div className="h-[190px] animate-pulse rounded-[24px] bg-sand-deep sm:h-[240px]" />
      <div className="mt-4 flex items-start gap-4 px-3">
        <div className="-mt-10 size-20 animate-pulse rounded-full border-4 border-sand bg-sand-deep sm:-mt-12 sm:size-24" />
        <div className="space-y-3 pt-3">
          <div className="h-8 w-44 animate-pulse rounded bg-sand-deep" />
          <div className="h-5 w-64 animate-pulse rounded bg-sand-deep/80" />
        </div>
      </div>
      <div className="mt-10 h-24 animate-pulse rounded-xl bg-white" />
    </div>
  );
}

export default function UserPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<UserFallback />}>
      <UserContent params={params} />
    </Suspense>
  );
}
