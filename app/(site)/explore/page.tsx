import type { Metadata } from "next";
import { Suspense } from "react";
import { ExploreClient } from "@/components/explore/explore-client";

export const metadata: Metadata = {
  title: "Explore routes",
  description:
    "Browse Cambodia travel templates by province, days, budget, and travel style. Every route comes with a real day-by-day plan.",
};

async function ExploreContent({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const province = Array.isArray(params.province)
    ? params.province[0]
    : params.province;

  return <ExploreClient initialProvince={province} />;
}

function ExploreFallback() {
  return (
    <div className="mx-auto w-full max-w-[1240px] px-5 pb-24 pt-10 sm:px-8 lg:pt-14">
      <div className="h-4 w-24 animate-pulse rounded bg-sand-deep" />
      <div className="mt-4 h-12 w-full max-w-xl animate-pulse rounded-xl bg-sand-deep" />
      <div className="mt-4 h-5 w-full max-w-lg animate-pulse rounded bg-sand-deep/80" />
      <div className="mt-8 h-12 w-full animate-pulse rounded-full bg-sand-deep/80" />
      <div className="mt-10 grid gap-10 lg:grid-cols-[250px_1fr] lg:gap-12">
        <div className="hidden space-y-6 lg:block">
          {[1, 2, 3].map((item) => (
            <div key={item} className="h-24 animate-pulse rounded-xl bg-white" />
          ))}
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          {[1, 2, 3, 4].map((item) => (
            <div key={item} className="h-[360px] animate-pulse rounded-[20px] bg-white" />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function ExplorePage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  return (
    <Suspense fallback={<ExploreFallback />}>
      <ExploreContent searchParams={searchParams} />
    </Suspense>
  );
}
