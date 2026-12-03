import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  CAMBODIA_MAP_HEIGHT,
  CAMBODIA_MAP_WIDTH,
  type CambodiaShape,
} from "@/lib/geography/cambodia-map-types";

export type { CambodiaShape } from "@/lib/geography/cambodia-map-types";
export { CAMBODIA_MAP_HEIGHT, CAMBODIA_MAP_WIDTH };

type Position = [number, number];
type Geometry =
  | { type: "Polygon"; coordinates: Position[][] }
  | { type: "MultiPolygon"; coordinates: Position[][][] };

type Feature = {
  properties: { slug: string; name: string };
  geometry: Geometry;
};

const EXTERNAL: Record<string, { dx: number; dy: number; anchor: "start" | "end" }> = {
  "phnom-penh": { dx: 36, dy: 6, anchor: "start" },
  kep: { dx: 28, dy: 18, anchor: "start" },
  pailin: { dx: -16, dy: -4, anchor: "end" },
  "preah-sihanouk": { dx: -28, dy: 22, anchor: "end" },
};

function mercator(latitude: number) {
  const radians = (latitude * Math.PI) / 180;
  return Math.log(Math.tan(Math.PI / 4 + radians / 2));
}

function ringsOf(geometry: Geometry): Position[][] {
  return geometry.type === "Polygon" ? geometry.coordinates : geometry.coordinates.flat();
}

function projectCollection(features: Feature[]) {
  let minLon = Infinity;
  let maxLon = -Infinity;
  let minLat = Infinity;
  let maxLat = -Infinity;
  for (const feature of features) {
    for (const ring of ringsOf(feature.geometry)) {
      for (const [lon, lat] of ring) {
        minLon = Math.min(minLon, lon);
        maxLon = Math.max(maxLon, lon);
        minLat = Math.min(minLat, lat);
        maxLat = Math.max(maxLat, lat);
      }
    }
  }
  const pad = 28;
  const south = mercator(minLat);
  const north = mercator(maxLat);
  const xUnits = ((maxLon - minLon) * Math.PI) / 180;
  const yUnits = north - south;
  const innerWidth = CAMBODIA_MAP_WIDTH - pad * 2;
  const innerHeight = CAMBODIA_MAP_HEIGHT - pad * 2;
  const scale = Math.min(innerWidth / xUnits, innerHeight / yUnits);
  const usedWidth = xUnits * scale;
  const usedHeight = yUnits * scale;
  const offsetX = pad + (innerWidth - usedWidth) / 2;
  const offsetY = pad + (innerHeight - usedHeight) / 2;
  return (lon: number, lat: number): [number, number] => [
    offsetX + ((lon - minLon) * Math.PI / 180) * scale,
    offsetY + (north - mercator(lat)) * scale,
  ];
}

function simplify(points: Array<[number, number]>, minDistance: number) {
  if (points.length < 3) return points;
  const kept: Array<[number, number]> = [points[0]];
  for (const point of points.slice(1, -1)) {
    const last = kept[kept.length - 1];
    const dx = point[0] - last[0];
    const dy = point[1] - last[1];
    if (dx * dx + dy * dy >= minDistance * minDistance) kept.push(point);
  }
  kept.push(points[points.length - 1]);
  return kept;
}

function ringPath(ring: Position[], project: (lon: number, lat: number) => [number, number]) {
  const projected = simplify(
    ring.map(([lon, lat]) => project(lon, lat)),
    1.15,
  );
  return projected
    .map(([x, y], index) => `${index === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`)
    .join("") + "Z";
}

function centroid(ring: Position[], project: (lon: number, lat: number) => [number, number]) {
  let area = 0;
  let x = 0;
  let y = 0;
  const points = ring.map(([lon, lat]) => project(lon, lat));
  for (let index = 0; index < points.length - 1; index += 1) {
    const [x1, y1] = points[index];
    const [x2, y2] = points[index + 1];
    const cross = x1 * y2 - x2 * y1;
    area += cross;
    x += (x1 + x2) * cross;
    y += (y1 + y2) * cross;
  }
  if (Math.abs(area) < 1) {
    const [first] = points;
    return first;
  }
  area *= 0.5;
  return [x / (6 * area), y / (6 * area)] as [number, number];
}

let cached: CambodiaShape[] | null = null;

export function getCambodiaMapShapes(): CambodiaShape[] {
  if (cached) return cached;
  const file = readFileSync(join(process.cwd(), "public/data/cambodia-provinces.json"), "utf8");
  const collection = JSON.parse(file) as { features: Feature[] };
  const project = projectCollection(collection.features);
  const placed: Array<{ x: number; y: number }> = [];

  cached = collection.features.map((feature) => {
    const rings = ringsOf(feature.geometry);
    const outer = rings.reduce((largest, ring) => (ring.length > largest.length ? ring : largest), rings[0]);
    const [cx, cy] = centroid(outer, project);
    const external = EXTERNAL[feature.properties.slug];
    const labelX = external ? cx + external.dx : cx;
    const labelY = external ? cy + external.dy : cy;
    const crowded = placed.some((point) => Math.hypot(point.x - labelX, point.y - labelY) < 28);
    if (!external && !crowded) placed.push({ x: labelX, y: labelY });
    if (external) placed.push({ x: labelX, y: labelY });

    return {
      slug: feature.properties.slug,
      name: feature.properties.name,
      d: rings.map((ring) => ringPath(ring, project)).join(""),
      cx,
      cy,
      labelX,
      labelY,
      labelAnchor: external?.anchor ?? "middle",
      external: Boolean(external),
      small: Boolean(external) || crowded,
    };
  });
  return cached;
}
