"use client";

import { useEffect, useRef, useState } from "react";
import { useTheme } from "next-themes";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Maximize2, Minimize2, Minus, Plus, Scan } from "lucide-react";
import type { ActivityStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

/**
 * Workspace map: Leaflet + raster basemaps.
 *
 * Light uses the readable OpenStreetMap raster with a slight desaturation.
 * Dark uses Esri's keyless World Dark Gray Canvas, a real dark tile set — no
 * CSS inversion, so labels keep their native contrast. The lime line is a
 * straight-line connection between mapped stops; no road distance or travel
 * time is implied or estimated anywhere in this component.
 */
const TILE_LAYERS = {
  light: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
  dark: "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}",
} as const;

const TILE_ATTRIBUTION = {
  light:
    '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  dark: 'Tiles &copy; <a href="https://www.esri.com/">Esri</a> — Esri, HERE, Garmin, &copy; OpenStreetMap contributors',
} as const;

export type WorkspaceMapPoint = {
  id: string;
  number: number;
  title: string;
  latitude: number;
  longitude: number;
  status: ActivityStatus;
};

export type WorkspaceMapCanvasProps = {
  points: WorkspaceMapPoint[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  mode?: "compact" | "full";
  interactive?: boolean;
  ariaLabel?: string;
};

type MarkerRecord = {
  marker: L.Marker;
  element: HTMLElement | null;
};

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function setMarkerSelected(record: MarkerRecord, selected: boolean) {
  if (record.element) {
    record.element.dataset.selected = selected ? "true" : "false";
    record.element.setAttribute("aria-pressed", String(selected));
  }
  record.marker.setZIndexOffset(selected ? 1000 : 0);
}

function fitToPoints(
  map: L.Map,
  points: WorkspaceMapPoint[],
  mode: "compact" | "full",
  animate: boolean,
) {
  if (points.length === 0) return;
  if (points.length === 1) {
    map.setView([points[0].latitude, points[0].longitude], 12.8, { animate });
    return;
  }
  const bounds = L.latLngBounds(
    points.map(
      (point) => [point.latitude, point.longitude] as [number, number],
    ),
  );
  map.fitBounds(bounds, {
    padding: mode === "compact" ? [56, 56] : [110, 90],
    maxZoom: 13.5,
    animate,
  });
}

export function WorkspaceMapCanvas({
  points,
  selectedId,
  onSelect,
  mode = "full",
  interactive = true,
  ariaLabel = "Workspace map showing mapped itinerary stops",
}: WorkspaceMapCanvasProps) {
  const { resolvedTheme } = useTheme();
  const theme = resolvedTheme === "dark" ? "dark" : "light";
  const containerRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const markerGroupRef = useRef<L.LayerGroup | null>(null);
  const routeGroupRef = useRef<L.LayerGroup | null>(null);
  const markersRef = useRef<Record<string, MarkerRecord>>({});
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [pseudoFullscreen, setPseudoFullscreen] = useState(false);

  const selectedIdRef = useRef(selectedId);
  const onSelectRef = useRef(onSelect);
  const themeRef = useRef<"light" | "dark">("light");
  const fittedKeyRef = useRef("");
  const lastSelectedRef = useRef<string | null>(selectedId);

  useEffect(() => {
    selectedIdRef.current = selectedId;
  }, [selectedId]);

  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  const expanded = isFullscreen || pseudoFullscreen;
  const pointsKey = points
    .map((point) => `${point.id}:${point.latitude}:${point.longitude}`)
    .join("|");

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let map: L.Map;
    try {
      map = L.map(container, {
        center: [12.5657, 104.991],
        zoom: 7,
        minZoom: 5,
        maxZoom: 18,
        zoomControl: false,
        attributionControl: false,
        scrollWheelZoom: false,
        dragging: interactive,
        touchZoom: interactive,
        doubleClickZoom: interactive,
        boxZoom: false,
        keyboard: true,
        worldCopyJump: true,
        preferCanvas: true,
        zoomSnap: 0.5,
      });
    } catch {
      const timer = window.setTimeout(() => setFailed(true), 0);
      return () => window.clearTimeout(timer);
    }

    mapRef.current = map;
    tileLayerRef.current = L.tileLayer(TILE_LAYERS[themeRef.current], {
      maxZoom: 19,
      attribution: TILE_ATTRIBUTION[themeRef.current],
    }).addTo(map);
    container.dataset.theme = themeRef.current;

    routeGroupRef.current = L.layerGroup().addTo(map);
    markerGroupRef.current = L.layerGroup().addTo(map);

    const readyTimer = window.setTimeout(() => setReady(true), 0);
    const resizeObserver = new ResizeObserver(() => map.invalidateSize());
    resizeObserver.observe(container);

    return () => {
      window.clearTimeout(readyTimer);
      resizeObserver.disconnect();
      map.remove();
      mapRef.current = null;
      tileLayerRef.current = null;
      markerGroupRef.current = null;
      routeGroupRef.current = null;
      markersRef.current = {};
    };
  }, [interactive]);

  // Swap the basemap without recreating the map, preserving camera and layers.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    if (tileLayerRef.current) map.removeLayer(tileLayerRef.current);
    const layer = L.tileLayer(TILE_LAYERS[theme], {
      maxZoom: 19,
      attribution: TILE_ATTRIBUTION[theme],
    }).addTo(map);
    layer.bringToBack();
    tileLayerRef.current = layer;
    map.getContainer().dataset.theme = theme;
  }, [theme, ready]);

  useEffect(() => {
    const map = mapRef.current;
    const markerGroup = markerGroupRef.current;
    const routeGroup = routeGroupRef.current;
    if (!map || !markerGroup || !routeGroup || !ready) return;

    markerGroup.clearLayers();
    routeGroup.clearLayers();
    markersRef.current = {};

    if (points.length > 1) {
      const latLngs = points.map(
        (point) => [point.latitude, point.longitude] as [number, number],
      );
      L.polyline(latLngs, {
        color: theme === "dark" ? "#F5F5EF" : "#18251D",
        weight: 7,
        opacity: theme === "dark" ? 0.22 : 0.16,
        lineCap: "round",
        lineJoin: "round",
        interactive: false,
      }).addTo(routeGroup);
      L.polyline(latLngs, {
        color: "#C5F36B",
        weight: 4,
        opacity: 1,
        lineCap: "round",
        lineJoin: "round",
        interactive: false,
      }).addTo(routeGroup);
    }

    const centerLongitude =
      points.reduce((sum, point) => sum + point.longitude, 0) / points.length;

    points.forEach((point) => {
      const label = escapeHtml(point.title);
      const statusClass = `ws-map-status-${point.status}`;
      const sideClass =
        point.longitude <= centerLongitude
          ? "ws-map-marker--right"
          : "ws-map-marker--left";
      const icon = L.divIcon({
        className: `ws-map-marker ${statusClass} ${sideClass}`,
        html: `<span class="ws-map-dot"><span class="sr-only">Stop </span>${point.number}</span><span class="ws-map-label">${label}</span>`,
        iconSize: [32, 32],
        iconAnchor: [16, 16],
      });

      const marker = L.marker([point.latitude, point.longitude], {
        icon,
        keyboard: true,
        title: `Stop ${point.number}: ${point.title}`,
        riseOnHover: true,
        autoPanOnFocus: true,
      }).addTo(markerGroup);

      const element = marker.getElement() ?? null;
      if (element) {
        element.addEventListener("keydown", (event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            onSelectRef.current(point.id);
          }
        });
      }

      marker.on("click", () => onSelectRef.current(point.id));
      const record = { marker, element };
      markersRef.current[point.id] = record;
      setMarkerSelected(record, point.id === selectedIdRef.current);
    });
  }, [points, ready, theme]);

  // Fit when the visible stop set (or its coordinates) changes — not on a
  // status/title edit, which should not move the camera.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    if (fittedKeyRef.current === pointsKey) return;
    const animate = fittedKeyRef.current !== "";
    fittedKeyRef.current = pointsKey;
    fitToPoints(map, points, mode, animate);
  }, [pointsKey, points, ready, mode]);

  useEffect(() => {
    if (!ready) return;
    for (const [id, record] of Object.entries(markersRef.current)) {
      setMarkerSelected(record, id === selectedId);
    }

    if (lastSelectedRef.current === selectedId) return;
    lastSelectedRef.current = selectedId;

    const map = mapRef.current;
    const point = selectedId
      ? points.find((item) => item.id === selectedId)
      : null;
    if (!map || !point) return;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const zoom = Math.max(map.getZoom(), 12.4);
    if (reduced || !interactive) {
      map.setView([point.latitude, point.longitude], zoom, { animate: false });
    } else {
      map.flyTo([point.latitude, point.longitude], zoom, { duration: 0.45 });
    }
  }, [selectedId, points, ready, interactive]);

  useEffect(() => {
    function onFullscreenChange() {
      setIsFullscreen(document.fullscreenElement === rootRef.current);
      window.setTimeout(() => mapRef.current?.invalidateSize(), 80);
    }
    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () =>
      document.removeEventListener("fullscreenchange", onFullscreenChange);
  }, []);

  useEffect(() => {
    if (!pseudoFullscreen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setPseudoFullscreen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    const timer = window.setTimeout(
      () => mapRef.current?.invalidateSize(),
      80,
    );

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
      window.clearTimeout(timer);
    };
  }, [pseudoFullscreen]);

  useEffect(() => {
    const timer = window.setTimeout(() => mapRef.current?.invalidateSize(), 80);
    return () => window.clearTimeout(timer);
  }, [expanded]);

  async function toggleFullscreen() {
    const root = rootRef.current;
    if (!root) return;
    if (document.fullscreenElement) {
      try {
        await document.exitFullscreen();
      } catch {
        // Browser refused to leave fullscreen; nothing else to do.
      }
      return;
    }
    if (pseudoFullscreen) {
      setPseudoFullscreen(false);
      return;
    }
    if (typeof root.requestFullscreen === "function") {
      try {
        await root.requestFullscreen();
        return;
      } catch {
        // Fall back to a fixed overlay when element fullscreen is unavailable.
      }
    }
    setPseudoFullscreen(true);
  }

  return (
    <div
      ref={rootRef}
      role="region"
      aria-label={ariaLabel}
      className={cn(
        "ws-map-shell relative isolate h-full w-full overflow-hidden bg-muted",
        expanded && "fixed inset-0 z-[100] h-dvh w-screen",
      )}
      data-theme={theme}
      data-mode={mode}
    >
      <style>{`
        .ws-map-shell .leaflet-container {
          height: 100%;
          width: 100%;
          background: var(--muted);
          font-family: inherit;
          outline-offset: -2px;
        }
        .ws-map-shell[data-theme="dark"] .leaflet-container {
          background: #101a15;
        }
        .ws-map-shell .leaflet-container:focus-visible {
          outline: 2px solid var(--ring);
          outline-offset: 2px;
        }
        .ws-map-shell .leaflet-tile-pane {
          filter: saturate(0.74) contrast(0.97) brightness(1.02);
        }
        .ws-map-shell[data-theme="dark"] .leaflet-tile-pane {
          filter: none;
        }
        .ws-map-shell .leaflet-control-container {
          display: none;
        }
        .ws-map-marker {
          background: transparent;
          border: 0;
          overflow: visible !important;
        }
        .ws-map-dot {
          position: absolute;
          inset: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 2px solid #ffffff;
          border-radius: 999px;
          background: #18251d;
          color: #f5f5ef;
          font-family: var(--font-heading), ui-sans-serif, system-ui, sans-serif;
          font-size: 11px;
          font-weight: 700;
          line-height: 1;
          box-shadow: 0 8px 18px -6px rgba(16, 26, 19, 0.65);
          transition: transform 180ms ease, background-color 180ms ease, color 180ms ease;
        }
        .ws-map-status-completed .ws-map-dot {
          background: #287a43;
          color: #ffffff;
        }
        .ws-map-status-on_trip .ws-map-dot {
          background: #c5f36b;
          color: #18251d;
        }
        .ws-map-status-skipped .ws-map-dot {
          background: #55645a;
          color: #f5f5ef;
          border-style: dashed;
        }
        .ws-map-shell[data-theme="dark"] .ws-map-status-completed .ws-map-dot {
          background: #70d69a;
          color: #0c2316;
          border-color: #101a15;
        }
        .ws-map-shell[data-theme="dark"] .ws-map-marker:not([data-selected="true"]) .ws-map-dot {
          border-color: #101a15;
        }
        .ws-map-marker:hover .ws-map-dot {
          transform: scale(1.06);
        }
        .ws-map-marker[data-selected="true"] .ws-map-dot {
          background: #c5f36b;
          color: #18251d;
          transform: scale(1.12);
          border-color: #ffffff;
          box-shadow:
            0 0 0 3px rgba(24, 37, 29, 0.24),
            0 8px 20px -6px rgba(16, 26, 19, 0.6);
        }
        .ws-map-label {
          position: absolute;
          left: 38px;
          top: 50%;
          width: 1px;
          height: 1px;
          margin: -1px;
          overflow: hidden;
          clip: rect(0 0 0 0);
          white-space: nowrap;
          transform: translateY(-50%);
        }
        .ws-map-marker--left .ws-map-label {
          left: auto;
          right: 38px;
        }
        .ws-map-marker[data-selected="true"] .ws-map-label {
          width: auto;
          height: auto;
          max-width: 168px;
          margin: 0;
          padding: 3px 9px;
          overflow: hidden;
          clip: auto;
          text-overflow: ellipsis;
          border: 1px solid #e0e4da;
          border-radius: 999px;
          background: #f5f5ef;
          color: #18251d;
          font-family: var(--font-geist-sans), ui-sans-serif, system-ui, sans-serif;
          font-size: 10px;
          font-weight: 700;
          line-height: 1.35;
          box-shadow: 0 3px 12px -4px rgba(16, 26, 19, 0.45);
          pointer-events: none;
        }
        .ws-map-shell[data-theme="dark"] .ws-map-label {
          border-color: #2c4433;
          background: #18251d;
          color: #f5f5ef;
        }
        .ws-map-marker:focus-visible .ws-map-dot {
          outline: 2px solid var(--ring);
          outline-offset: 3px;
        }
        @media (prefers-reduced-motion: reduce) {
          .ws-map-dot {
            transition: none;
          }
          .ws-map-marker:hover .ws-map-dot,
          .ws-map-marker[data-selected="true"] .ws-map-dot {
            transform: none;
          }
          .ws-map-marker[data-selected="true"] .ws-map-dot {
            transform: none;
          }
        }
      `}</style>

      <div ref={containerRef} className="relative z-0 h-full w-full" />

      <p className="sr-only">
        Map with {points.length} plotted {points.length === 1 ? "stop" : "stops"}:{" "}
        {points
          .map((point) => `stop ${point.number}, ${point.title}`)
          .join("; ")}
        . Connections are approximate straight lines, not road routes.
      </p>

      {failed && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-2 bg-muted px-6 text-center">
          <p className="font-heading text-sm font-semibold text-foreground">
            The interactive map could not start.
          </p>
          <p className="max-w-xs text-xs leading-5 text-muted-foreground">
            The stops are still listed next to the map. Reload the page to try
            again.
          </p>
        </div>
      )}

      {!failed && (
        <>
          <div
            role="group"
            aria-label="Map controls"
            className="absolute right-2.5 top-2.5 z-10 flex flex-col gap-1.5"
          >
            <button
              type="button"
              onClick={() => mapRef.current?.zoomIn()}
              aria-label="Zoom in"
              title="Zoom in"
              className="flex size-10 items-center justify-center rounded-full border border-border bg-card/95 text-foreground shadow-sm backdrop-blur transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <Plus aria-hidden className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => mapRef.current?.zoomOut()}
              aria-label="Zoom out"
              title="Zoom out"
              className="flex size-10 items-center justify-center rounded-full border border-border bg-card/95 text-foreground shadow-sm backdrop-blur transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <Minus aria-hidden className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                const map = mapRef.current;
                if (map) fitToPoints(map, points, mode, true);
              }}
              aria-label="Fit all mapped stops"
              title="Fit all mapped stops"
              className="flex size-10 items-center justify-center rounded-full border border-border bg-card/95 text-foreground shadow-sm backdrop-blur transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <Scan aria-hidden className="size-4" />
            </button>
            <button
              type="button"
              onClick={toggleFullscreen}
              aria-label={expanded ? "Exit fullscreen map" : "Fullscreen map"}
              title={expanded ? "Exit fullscreen" : "Fullscreen"}
              className="flex size-10 items-center justify-center rounded-full border border-border bg-card/95 text-foreground shadow-sm backdrop-blur transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {expanded ? (
                <Minimize2 aria-hidden className="size-4" />
              ) : (
                <Maximize2 aria-hidden className="size-4" />
              )}
            </button>
          </div>

          <div className="absolute left-2 top-2 z-10 max-w-[calc(100%-5.5rem)] rounded-full border border-border/70 bg-card/90 px-2.5 py-1 text-[9px] leading-4 text-muted-foreground shadow-sm backdrop-blur">
            <a
              href="https://www.openstreetmap.org/copyright"
              target="_blank"
              rel="noreferrer"
              className="underline-offset-2 hover:underline"
            >
              © OpenStreetMap
            </a>
            <span aria-hidden> contributors</span>
            {theme === "dark" && (
              <>
                <span aria-hidden> · </span>
                <a
                  href="https://www.esri.com/"
                  target="_blank"
                  rel="noreferrer"
                  className="underline-offset-2 hover:underline"
                >
                  © Esri
                </a>
              </>
            )}
            <span aria-hidden> · </span>
            <a
              href="https://leafletjs.com"
              target="_blank"
              rel="noreferrer"
              className="underline-offset-2 hover:underline"
            >
              Leaflet
            </a>
          </div>
        </>
      )}
    </div>
  );
}
