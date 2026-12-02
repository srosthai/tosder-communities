"use client";

import dynamic from "next/dynamic";
import { MapPin } from "lucide-react";
import type { WorkspaceMapCanvasProps } from "./workspace-map-canvas";

const WorkspaceMapCanvas = dynamic(
  () =>
    import("./workspace-map-canvas").then((module) => module.WorkspaceMapCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-muted">
        <div className="flex flex-col items-center gap-2 text-muted-foreground">
          <MapPin
            aria-hidden
            className="size-5 animate-pulse motion-reduce:animate-none"
          />
          <span className="text-[0.62rem] font-medium uppercase tracking-[0.14em]">
            Loading map
          </span>
        </div>
      </div>
    ),
  },
);

export function WorkspaceMap(props: WorkspaceMapCanvasProps) {
  return <WorkspaceMapCanvas {...props} />;
}
