"use client";

import dynamic from "next/dynamic";
import { MapPinned } from "lucide-react";

const Canvas = dynamic(
  () => import("./province-atlas-canvas").then((mod) => mod.ProvinceAtlasCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-muted text-muted-foreground">
        <span className="inline-flex items-center gap-2 text-[0.68rem] font-semibold uppercase tracking-[0.14em]">
          <MapPinned className="size-4 animate-pulse motion-reduce:animate-none" aria-hidden />
          Loading provinces
        </span>
      </div>
    ),
  },
);

export function ProvinceAtlasMap({
  highlightSlug,
  links,
  className,
}: {
  highlightSlug?: string;
  links?: Record<string, string>;
  className?: string;
}) {
  return (
    <div className={className}>
      <Canvas highlightSlug={highlightSlug} links={links} />
    </div>
  );
}
