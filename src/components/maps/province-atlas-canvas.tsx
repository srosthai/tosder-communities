"use client";

import { useEffect, useRef } from "react";
import { useTheme } from "next-themes";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

type ProvinceProperties = {
  slug: string;
  name: string;
  id: string;
};

type ProvinceCollection = {
  type: "FeatureCollection";
  features: Array<{
    type: "Feature";
    properties: ProvinceProperties;
    geometry: GeoJSON.Geometry;
  }>;
};

const TILES = {
  light: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
  dark: "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}",
} as const;

const ATTRIBUTION = {
  light:
    '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  dark: '&copy; <a href="https://www.esri.com/">Esri</a>',
} as const;

function styleFor(active: boolean, hovered: boolean): L.PathOptions {
  if (active) {
    return {
      color: "#18251d",
      weight: 2,
      fillColor: "#c5f36b",
      fillOpacity: 0.82,
    };
  }
  if (hovered) {
    return {
      color: "#18251d",
      weight: 1.6,
      fillColor: "#c5f36b",
      fillOpacity: 0.55,
    };
  }
  return {
    color: "#18251d",
    weight: 1,
    fillColor: "#18251d",
    fillOpacity: 0.18,
  };
}

export function ProvinceAtlasCanvas({
  highlightSlug,
  links,
}: {
  highlightSlug?: string;
  links?: Record<string, string>;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const { resolvedTheme } = useTheme();
  const theme = resolvedTheme === "dark" ? "dark" : "light";

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    let cancelled = false;
    const map = L.map(root, {
      zoomControl: false,
      attributionControl: true,
      scrollWheelZoom: false,
    });
    const tiles = L.tileLayer(TILES[theme], {
      attribution: ATTRIBUTION[theme],
      maxZoom: 12,
    }).addTo(map);
    L.control.zoom({ position: "bottomright" }).addTo(map);
    let layer: L.GeoJSON | null = null;

    fetch("/data/cambodia-provinces.json")
      .then((response) => response.json())
      .then((collection: ProvinceCollection) => {
        if (cancelled) return;
        layer = L.geoJSON(collection as unknown as GeoJSON.GeoJsonObject, {
          style: (feature) => {
            const slug = feature?.properties?.slug as string | undefined;
            return styleFor(slug === highlightSlug, false);
          },
          onEachFeature: (feature, layer) => {
            const polygon = layer as L.Path;
            const slug = feature.properties?.slug as string | undefined;
            const name = feature.properties?.name as string | undefined;
            if (!slug || !name) return;
            polygon.bindTooltip(name, {
              sticky: true,
              direction: "center",
              className: "province-tip",
            });
            polygon.on("mouseover", () => {
              if (slug !== highlightSlug) polygon.setStyle(styleFor(false, true));
              polygon.bringToFront();
            });
            polygon.on("mouseout", () => {
              polygon.setStyle(styleFor(slug === highlightSlug, false));
            });
            const href = links?.[slug];
            if (href) {
              layer.on("click", () => {
                window.location.assign(href);
              });
            }
          },
        }).addTo(map);
        const bounds = layer.getBounds();
        if (bounds.isValid()) {
          map.fitBounds(bounds, { padding: [18, 18] });
        }
      })
      .catch(() => {
        if (!cancelled) {
          map.setView([12.6, 104.9], 7);
        }
      });

    return () => {
      cancelled = true;
      tiles.remove();
      layer?.remove();
      map.remove();
    };
  }, [highlightSlug, links, theme]);

  return (
    <div ref={rootRef} className="province-atlas h-full w-full" />
  );
}
