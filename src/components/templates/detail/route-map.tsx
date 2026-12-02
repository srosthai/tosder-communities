"use client";

import dynamic from "next/dynamic";
import { MapPin } from "lucide-react";
import { cn } from "@/lib/utils";

export type MapPoint = {
  id: string;
  number: number;
  title: string;
  latitude: number;
  longitude: number;
};

export type RouteMapProps = {
  points: MapPoint[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  mode?: "compact" | "full";
  className?: string;
};

const MapCanvas = dynamic(() => import("./map-canvas").then((mod) => mod.MapCanvas), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center bg-muted">
      <div className="flex flex-col items-center gap-2 text-muted-foreground">
        <MapPin aria-hidden className="size-5 animate-pulse motion-reduce:animate-none" />
        <span className="text-[0.65rem] font-medium uppercase tracking-[0.14em]">
          Loading map
        </span>
      </div>
    </div>
  ),
});

export function RouteMap({ className, ...props }: RouteMapProps) {
  return (
    <div className={cn("relative h-full w-full overflow-hidden bg-muted", className)}>
      <MapCanvas {...props} />
    </div>
  );
}
