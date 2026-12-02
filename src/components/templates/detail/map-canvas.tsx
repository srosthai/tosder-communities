"use client";

import { useEffect, useRef, useState } from "react";
import { useTheme } from "next-themes";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Maximize2, Minimize2, Minus, Plus, Scan } from "lucide-react";
import { cn } from "@/lib/utils";
import type { MapPoint, RouteMapProps } from "./route-map";

/**
 * Map stack: Leaflet + raster basemaps.
 *
 * Light keeps the readable, labelled OpenStreetMap raster with a light
 * desaturation filter to match the editorial cream palette. Dark uses Esri's
 * keyless World Dark Gray Canvas — a real dark tile set, so no CSS invert is
 * applied and labels/roads keep their native contrast. The lime route,
 * markers, selection and camera are Leaflet layers independent of the tile
 * layer, so swapping themes keeps all of that state.
 *
 * No routing service (e.g. ORS) is configured here: the lime line is a
 * straight-line connection between mapped stops. We never estimate travel
 * time or claim road distance.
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
  points: MapPoint[],
  mode: "compact" | "full",
  animate: boolean,
) {
  if (points.length === 0) return;
  if (points.length === 1) {
    map.setView(
      [points[0].latitude, points[0].longitude],
      13.4,
      { animate },
    );
    return;
  }

  const bounds = L.latLngBounds(
    points.map((point) => [point.latitude, point.longitude] as [number, number]),
  );
  map.fitBounds(bounds, {
    padding: mode === "compact" ? [96, 90] : [150, 110],
    maxZoom: 14.2,
    animate,
  });
}


type LabelBox = { left: number; top: number; right: number; bottom: number };

function overlaps(a: LabelBox, b: LabelBox) {
  return !(a.right <= b.left || a.left >= b.right || a.bottom <= b.top || a.top >= b.bottom);
}

/**
 * Picks a side for every name pill so it stays inside the map, clear of the
 * zoom/fullscreen controls, other pins and other labels. The selected stop is
 * placed first and always keeps its label visible.
 */
function layoutStopLabels(root: HTMLElement) {
  const container = root.querySelector<HTMLElement>(".leaflet-container");
  if (!container) return;
  const compact = root.dataset.mode === "compact";
  const mapRect = container.getBoundingClientRect();
  const width = mapRect.width;
  const height = mapRect.height;
  const controls = root.querySelector<HTMLElement>('[aria-label="Map controls"]');
  const controlsRect = controls?.getBoundingClientRect();
  const controlsBox: LabelBox | null = controlsRect
    ? {
        left: controlsRect.left - mapRect.left,
        top: controlsRect.top - mapRect.top,
        right: controlsRect.right - mapRect.left,
        bottom: controlsRect.bottom - mapRect.top,
      }
    : null;

  const markers = Array.from(
    root.querySelectorAll<HTMLElement>(".route-stop-marker"),
  );
  if (markers.length === 0) return;

  const dotBoxes = markers.map((marker) => {
    const dot = marker.querySelector<HTMLElement>(".route-stop-dot");
    const rect = dot?.getBoundingClientRect();
    return rect
      ? {
          left: rect.left - mapRect.left,
          top: rect.top - mapRect.top,
          right: rect.right - mapRect.left,
          bottom: rect.bottom - mapRect.top,
          cx: rect.left - mapRect.left + rect.width / 2,
          cy: rect.top - mapRect.top + rect.height / 2,
        }
      : { left: 0, top: 0, right: 0, bottom: 0, cx: 0, cy: 0 };
  });

  const selectedIndex = markers.findIndex(
    (marker) => marker.dataset.selected === "true",
  );
  const order = markers
    .map((_, index) => index)
    .sort((a, b) => {
      if (a === selectedIndex) return -1;
      if (b === selectedIndex) return 1;
      return a - b;
    });
  const placed: LabelBox[] = [];
  const sides = ["right", "left", "bottom", "top"] as const;

  for (const index of order) {
    const marker = markers[index];
    const label = marker.querySelector<HTMLElement>(".route-stop-label");
    if (!label) continue;
    if (compact && index !== selectedIndex) continue;

    const dot = dotBoxes[index];
    const labelWidth = label.offsetWidth;
    const labelHeight = label.offsetHeight;
    if (labelWidth === 0 || labelHeight === 0) continue;

    const boxes = sides.map((side) => {
      if (side === "right") {
        return {
          side,
          left: dot.cx + 24,
          top: dot.cy - labelHeight / 2,
          right: dot.cx + 24 + labelWidth,
          bottom: dot.cy + labelHeight / 2,
        };
      }
      if (side === "left") {
        return {
          side,
          left: dot.cx - 24 - labelWidth,
          top: dot.cy - labelHeight / 2,
          right: dot.cx - 24,
          bottom: dot.cy + labelHeight / 2,
        };
      }
      if (side === "bottom") {
        return {
          side,
          left: dot.cx - labelWidth / 2,
          top: dot.cy + 24,
          right: dot.cx + labelWidth / 2,
          bottom: dot.cy + 24 + labelHeight,
        };
      }
      return {
        side,
        left: dot.cx - labelWidth / 2,
        top: dot.cy - 24 - labelHeight,
        right: dot.cx + labelWidth / 2,
        bottom: dot.cy - 24,
      };
    });

    const score = (box: LabelBox) => {
      let value = 0;
      if (box.left < 4 || box.right > width - 4) value += 1000;
      if (box.top < 4 || box.bottom > height - 4) value += 1000;
      if (controlsBox && overlaps(box, controlsBox)) value += 500;
      if (placed.some((other) => overlaps(box, other))) value += 120;
      dotBoxes.forEach((other, otherIndex) => {
        if (otherIndex !== index && overlaps(box, other)) value += 80;
      });
      return value;
    };

    const scored = boxes
      .map((box) => ({ ...box, score: score(box) }))
      .sort((a, b) => a.score - b.score);
    const chosen = scored[0] ?? boxes[0];

    marker.classList.remove(
      "route-stop-marker--right",
      "route-stop-marker--left",
      "route-stop-marker--bottom",
      "route-stop-marker--top",
    );
    marker.classList.add(`route-stop-marker--${chosen.side}`);
    placed.push(chosen);
  }
}

export function MapCanvas({ points, selectedId, onSelect, mode = "full" }: RouteMapProps) {
  const { theme: activeTheme } = useTheme();
  const theme = activeTheme === "dark" ? "dark" : "light";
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
  const hasFittedRef = useRef(false);
  const hasFocusedSelectionRef = useRef(false);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    selectedIdRef.current = selectedId;
  }, [selectedId]);

  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  const expanded = isFullscreen || pseudoFullscreen;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let map: L.Map;
    try {
      map = L.map(container, {
        center: [13.4, 103.86],
        zoom: 11,
        minZoom: 8,
        maxZoom: 18,
        zoomControl: false,
        attributionControl: false,
        scrollWheelZoom: false,
        dragging: mode === "full",
        touchZoom: mode === "full",
        doubleClickZoom: mode === "full",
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

    const resizeObserver = new ResizeObserver(() => {
      map.invalidateSize();
    });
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
  }, [mode]);

  // Swap the raster basemap without recreating the map: markers, route,
  // selection and camera are untouched.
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
      // Point labels inward so pills do not run off the edge of narrow maps.
      const side = point.longitude <= centerLongitude ? "right" : "left";
      const label = escapeHtml(point.title);
      const icon = L.divIcon({
        className: `route-stop-marker route-stop-marker--${side}`,
        html: `<span class="route-stop-dot">${point.number}</span><span class="route-stop-label" aria-hidden="true" title="${label}">${label}</span>`,
        iconSize: [44, 44],
        iconAnchor: [22, 22],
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
        element.setAttribute(
          "aria-label",
          `Stop ${point.number}: ${point.title}`,
        );
        element.addEventListener("keydown", (event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            onSelectRef.current(point.id);
          }
        });
      }

      marker.on("click", () => {
        onSelectRef.current(point.id);
      });

      const record = { marker, element };
      markersRef.current[point.id] = record;
      setMarkerSelected(record, point.id === selectedIdRef.current);
    });

    fitToPoints(map, points, mode, hasFittedRef.current);
    hasFittedRef.current = true;
  }, [points, ready, mode, theme]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;

    for (const [id, record] of Object.entries(markersRef.current)) {
      setMarkerSelected(record, id === selectedId);
    }

    if (!hasFocusedSelectionRef.current) {
      hasFocusedSelectionRef.current = true;
      return;
    }

    const point = selectedId
      ? points.find((item) => item.id === selectedId)
      : null;
    if (point) {
      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      const zoom = Math.max(map.getZoom(), 12.6);
      if (reduced) {
        map.setView([point.latitude, point.longitude], zoom, { animate: false });
      } else {
        map.flyTo([point.latitude, point.longitude], zoom, { duration: 0.45 });
      }
    }
  }, [selectedId, points, ready]);

  // Keep name pills inside the viewport and clear of controls and other pins.
  useEffect(() => {
    const map = mapRef.current;
    const root = rootRef.current;
    if (!map || !root || !ready) return;

    const run = () => layoutStopLabels(root);
    const timer = window.setTimeout(run, 80);
    map.on("zoomend moveend resize viewreset", run);
    window.addEventListener("resize", run);
    return () => {
      window.clearTimeout(timer);
      map.off("zoomend moveend resize viewreset", run);
      window.removeEventListener("resize", run);
    };
  }, [ready, points, mode, theme, selectedId]);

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

    const timer = window.setTimeout(() => mapRef.current?.invalidateSize(), 80);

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
        // Fall back to a fixed overlay for browsers without element fullscreen.
      }
    }
    setPseudoFullscreen(true);
  }

  return (
    <div
      ref={rootRef}
      role="region"
      aria-label="Route map showing mapped itinerary stops"
      className={cn(
        "route-map-shell relative isolate h-full w-full overflow-hidden bg-muted",
        expanded && "fixed inset-0 z-[100] h-dvh w-screen",
      )}
      data-theme={theme}
      data-mode={mode}
    >
      <style>{`
        .route-map-shell .leaflet-container {
          height: 100%;
          width: 100%;
          background: var(--muted);
          font-family: inherit;
          outline-offset: -2px;
        }
        .route-map-shell[data-theme="dark"] .leaflet-container {
          background: #101a15;
        }
        .route-map-shell .leaflet-container:focus-visible {
          outline: 2px solid var(--ring);
          outline-offset: 2px;
        }
        .route-map-shell .leaflet-tile-pane {
          filter: saturate(0.72) contrast(0.96) brightness(1.03);
        }
        .route-map-shell[data-theme="dark"] .leaflet-tile-pane {
          filter: none;
        }
        .route-map-shell .leaflet-control-container {
          display: none;
        }
        .route-stop-marker {
          background: transparent;
          border: 0;
          overflow: visible !important;
        }
        .route-stop-label {
          position: absolute;
          z-index: 5;
          max-width: 150px;
          overflow: hidden;
          pointer-events: none;
          white-space: nowrap;
          text-overflow: ellipsis;
          border: 1px solid #e0e4da;
          border-radius: 999px;
          background: #f5f5ef;
          color: #18251d;
          padding: 3px 8px;
          font-family: var(--font-geist-sans), ui-sans-serif, system-ui, sans-serif;
          font-size: 10px;
          font-weight: 600;
          line-height: 1.35;
          letter-spacing: 0.005em;
          box-shadow: 0 3px 12px -4px rgba(16, 26, 19, 0.45);
          user-select: none;
          transition:
            background-color 150ms ease,
            color 150ms ease,
            border-color 150ms ease;
        }
        .route-stop-marker--right .route-stop-label {
          left: 46px;
          top: 50%;
          transform: translateY(-50%);
        }
        .route-stop-marker--left .route-stop-label {
          right: 46px;
          top: 50%;
          transform: translateY(-50%);
        }
        .route-stop-marker--bottom .route-stop-label {
          top: 46px;
          left: 50%;
          transform: translateX(-50%);
        }
        .route-stop-marker--top .route-stop-label {
          bottom: 46px;
          left: 50%;
          transform: translateX(-50%);
        }
        .route-map-shell[data-theme="dark"] .route-stop-label {
          border-color: #405447;
          background: #1e2d24;
          color: #f5f5ef;
          box-shadow: 0 3px 14px -4px rgba(0, 0, 0, 0.7);
        }
        .route-stop-marker[data-selected="true"] .route-stop-label {
          z-index: 7;
          border-color: #b1e454;
          background: #c5f36b;
          color: #18251d;
          font-weight: 700;
          box-shadow: 0 3px 16px -4px rgba(16, 26, 19, 0.55);
        }
        .route-map-shell[data-mode="compact"] .route-stop-marker:not([data-selected="true"]) .route-stop-label {
          display: none;
        }
        .route-stop-marker:focus-visible {
          outline: 2px solid var(--ring);
          outline-offset: 2px;
          border-radius: 999px;
        }
        .route-stop-dot {
          position: absolute;
          left: 4px;
          top: 4px;
          display: flex;
          width: 36px;
          height: 36px;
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
          box-shadow: 0 8px 20px -6px rgba(16, 26, 19, 0.65);
          transition:
            transform 200ms ease,
            background-color 200ms ease,
            color 200ms ease;
        }
        .route-stop-marker:hover .route-stop-dot {
          transform: scale(1.05);
        }
        .route-stop-marker[data-selected="true"] .route-stop-dot {
          background: #c5f36b;
          color: #18251d;
          transform: scale(1.1);
          box-shadow:
            0 0 0 2px rgba(24, 37, 29, 0.22),
            0 8px 20px -6px rgba(16, 26, 19, 0.55);
        }
        @media (prefers-reduced-motion: reduce) {
          .route-stop-dot {
            transition: none;
          }
          .route-stop-marker:hover .route-stop-dot,
          .route-stop-marker[data-selected="true"] .route-stop-dot {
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
            The stops are still listed in the itinerary. Try reloading the page to
            see the map.
          </p>
        </div>
      )}

      {!failed && (
        <>
          <div
            role="group"
            aria-label="Map controls"
            className="absolute right-3 top-3 z-10 flex flex-col gap-1.5"
          >
            <button
              type="button"
              onClick={() => mapRef.current?.zoomIn()}
              aria-label="Zoom in"
              title="Zoom in"
              className="flex size-11 items-center justify-center rounded-full border border-border bg-card/95 text-foreground shadow-sm backdrop-blur transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <Plus aria-hidden className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => mapRef.current?.zoomOut()}
              aria-label="Zoom out"
              title="Zoom out"
              className="flex size-11 items-center justify-center rounded-full border border-border bg-card/95 text-foreground shadow-sm backdrop-blur transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <Minus aria-hidden className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                const map = mapRef.current;
                if (map) fitToPoints(map, points, mode, true);
              }}
              aria-label="Fit route"
              title="Fit route"
              className="flex size-11 items-center justify-center rounded-full border border-border bg-card/95 text-foreground shadow-sm backdrop-blur transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <Scan aria-hidden className="size-4" />
            </button>
            <button
              type="button"
              onClick={toggleFullscreen}
              aria-label={expanded ? "Exit fullscreen map" : "Fullscreen map"}
              title={expanded ? "Exit fullscreen" : "Fullscreen"}
              className="flex size-11 items-center justify-center rounded-full border border-border bg-card/95 text-foreground shadow-sm backdrop-blur transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {expanded ? (
                <Minimize2 aria-hidden className="size-4" />
              ) : (
                <Maximize2 aria-hidden className="size-4" />
              )}
            </button>
          </div>

          <div
            className={cn(
              "absolute right-2 z-10 flex flex-wrap items-center gap-x-1 gap-y-0 rounded-full border border-border/70 bg-card/90 px-2.5 py-1 text-[10px] leading-4 text-muted-foreground shadow-sm backdrop-blur",
              expanded
                ? "bottom-[calc(0.5rem+env(safe-area-inset-bottom))]"
                : "bottom-[calc(5.25rem+env(safe-area-inset-bottom))] lg:bottom-2",
            )}
          >
            <a
              href="https://www.openstreetmap.org/copyright"
              target="_blank"
              rel="noreferrer"
              className="underline-offset-2 hover:underline"
            >
              © OpenStreetMap
            </a>
            <span aria-hidden>contributors</span>
            {theme === "dark" && (
              <>
                <span aria-hidden>·</span>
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
            <span aria-hidden>·</span>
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
