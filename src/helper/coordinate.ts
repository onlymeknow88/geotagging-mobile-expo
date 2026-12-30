/** Helper koordinat GPS: format tampilan, DMS, jarak, dan bearing. */

export type CoordFormat = 'basic' | 'basic1' | 'dd1' | 'dd' | 'dms1' | 'dms';

export const COORD_FORMATS: CoordFormat[] = ['basic', 'basic1', 'dd1', 'dd', 'dms1', 'dms'];

/** Desimal derajat -> Derajat Menit Detik, mis. 0°7'30.0"N */
export function toDMS(deg: number, isLat: boolean): string {
  const dir = isLat ? (deg >= 0 ? 'N' : 'S') : deg >= 0 ? 'E' : 'W';
  const abs = Math.abs(deg);
  const d = Math.floor(abs);
  const mFloat = (abs - d) * 60;
  const m = Math.floor(mFloat);
  const s = ((mFloat - m) * 60).toFixed(1);
  return `${d}°${m}'${s}"${dir}`;
}

/**
 * Enam format koordinat yang sama dengan desain awal / pengaturan watermark:
 * basic  : 0.12500, 100.12500
 * basic1 : 0.12500, 100.12500 (±4.2m)
 * dd1    : Lat 0.125000° | Lng 100.125000°
 * dd     : Lat 0.125000° | Lng 100.125000° (±4.2m)
 * dms1   : 0°7'30.0"N 100°7'30.0"E
 * dms    : 0°7'30.0"N 100°7'30.0"E (±4.2m)
 */
export function formatCoordinates(
  lat: number,
  lng: number,
  accuracy: number | null | undefined,
  fmt: CoordFormat,
): string {
  const acc = accuracy != null && Number.isFinite(accuracy) ? ` (±${accuracy.toFixed(1)}m)` : '';
  switch (fmt) {
    case 'basic':
      return `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
    case 'basic1':
      return `${lat.toFixed(5)}, ${lng.toFixed(5)}${acc}`;
    case 'dd1':
      return `Lat ${lat.toFixed(6)}° | Lng ${lng.toFixed(6)}°`;
    case 'dd':
      return `Lat ${lat.toFixed(6)}° | Lng ${lng.toFixed(6)}°${acc}`;
    case 'dms1':
      return `${toDMS(lat, true)}  ${toDMS(lng, false)}`;
    case 'dms':
      return `${toDMS(lat, true)}  ${toDMS(lng, false)}${acc}`;
    default:
      return `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
  }
}

const EARTH_RADIUS_M = 6_371_000;
const toRad = (deg: number) => (deg * Math.PI) / 180;

/** Jarak haversine antara dua titik GPS, dalam meter. */
export function haversineMeters(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
): number {
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.sqrt(a));
}

/** Bearing awal dari titik 1 ke titik 2, 0..360 searah jarum jam dari utara. */
export function bearingDegrees(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
): number {
  const y = Math.sin(toRad(lng2 - lng1)) * Math.cos(toRad(lat2));
  const x =
    Math.cos(toRad(lat1)) * Math.sin(toRad(lat2)) -
    Math.sin(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.cos(toRad(lng2 - lng1));
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
}

export function isValidCoordinate(lat: number, lng: number): boolean {
  return (
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180 &&
    !(lat === 0 && lng === 0)
  );
}
