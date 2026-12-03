/**
 * Small, dependency-free geography helpers for the template detail page.
 *
 * Everything here is deliberately honest: the app has no routing or transport
 * data, so distances are great-circle (straight-line) approximations only. We
 * never estimate travel time or claim a road distance.
 */

export type GeoPoint = {
  latitude: number;
  longitude: number;
};

export type MaybeGeoPoint = {
  latitude: number | null;
  longitude: number | null;
};

const EARTH_RADIUS_KM = 6371.0088;

export function isGeoPoint(value: MaybeGeoPoint): value is GeoPoint {
  return (
    Number.isFinite(value.latitude) &&
    Number.isFinite(value.longitude) &&
    value.latitude !== null &&
    value.longitude !== null &&
    Math.abs(value.latitude) <= 90 &&
    Math.abs(value.longitude) <= 180
  );
}

/** Read explicit coordinate queries, not map viewport centers or place searches. */
export function coordinatesFromMapUrl(value: string): GeoPoint | null {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    const query = url.searchParams.get("query") ?? url.searchParams.get("q") ?? "";
    const at = url.pathname.match(/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/);
    const match = query.match(/^(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)$/) ?? at;
    if (!match) return null;
    const point = { latitude: Number(match[1]), longitude: Number(match[2]) };
    return isGeoPoint(point) ? point : null;
  } catch {
    return null;
  }
}

/** Great-circle distance in kilometres. */
export function haversineKm(from: GeoPoint, to: GeoPoint) {
  const toRadians = (degrees: number) => (degrees * Math.PI) / 180;
  const deltaLat = toRadians(to.latitude - from.latitude);
  const deltaLng = toRadians(to.longitude - from.longitude);
  const lat1 = toRadians(from.latitude);
  const lat2 = toRadians(to.latitude);

  const a =
    Math.sin(deltaLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(deltaLng / 2) ** 2;

  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(a)));
}

/** Sum of straight-line legs between consecutive points in route order. */
export function routeDistanceKm(points: GeoPoint[]) {
  let total = 0;
  for (let index = 1; index < points.length; index += 1) {
    total += haversineKm(points[index - 1], points[index]);
  }
  return total;
}

export function formatDistanceKm(km: number) {
  if (!Number.isFinite(km) || km < 0) return "";
  if (km === 0) return "< 1 km";
  if (km < 1) return "< 1 km";
  if (km < 10) return `${km.toFixed(1)} km`;
  return `${Math.round(km)} km`;
}

/**
 * Opens Google Maps directions in a new tab. When a previous mapped stop
 * exists we use it as the origin; otherwise Google Maps lets the visitor pick
 * their own starting point. No travel mode is set because the database does
 * not record one.
 */
export function googleMapsDirectionsUrl(destination: GeoPoint, origin?: GeoPoint | null) {
  const params = new URLSearchParams({
    api: "1",
    destination: `${destination.latitude},${destination.longitude}`,
  });
  if (origin) {
    params.set("origin", `${origin.latitude},${origin.longitude}`);
  }
  return `https://www.google.com/maps/dir/?${params.toString()}`;
}
