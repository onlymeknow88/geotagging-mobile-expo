/** Helper kompas murni (tanpa dependensi native) supaya mudah diuji. */

/** Normalisasi derajat ke rentang 0..359.999 */
export function normalizeDegrees(deg: number): number {
  const r = deg % 360;
  return r < 0 ? r + 360 : r;
}

const DIRECTIONS_ID = ['U', 'TL', 'T', 'TG', 'S', 'BD', 'B', 'BL'] as const;
const DIRECTIONS_ID_LONG = [
  'Utara',
  'Timur Laut',
  'Timur',
  'Tenggara',
  'Selatan',
  'Barat Daya',
  'Barat',
  'Barat Laut',
] as const;
const DIRECTIONS_EN = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'] as const;

/** Label arah mata angin 8 sektor. Sektor bergeser setengah sektor (22.5°). */
export function directionLabel(heading: number): string {
  const idx = Math.floor((normalizeDegrees(heading) + 22.5) / 45) % 8;
  return DIRECTIONS_ID[idx];
}

export function directionLabelLong(heading: number): string {
  const idx = Math.floor((normalizeDegrees(heading) + 22.5) / 45) % 8;
  return DIRECTIONS_ID_LONG[idx];
}

export function directionLabelEn(heading: number): string {
  const idx = Math.floor((normalizeDegrees(heading) + 22.5) / 45) % 8;
  return DIRECTIONS_EN[idx];
}

/**
 * Low-pass smoothing sirkular: bergerak dari prev ke next lewat jalur
 * terpendek di lingkaran, jadi lompatan 359° -> 1° tidak berputar balik.
 * alpha 0..1, makin besar makin responsif.
 */
export function smoothHeading(prev: number | null, next: number, alpha = 0.25): number {
  const target = normalizeDegrees(next);
  if (prev === null || !Number.isFinite(prev)) return target;
  let delta = target - normalizeDegrees(prev);
  if (delta > 180) delta -= 360;
  if (delta < -180) delta += 360;
  return normalizeDegrees(prev + delta * alpha);
}

/**
 * Heading dari magnetometer mentah saat HP relatif datar.
 * Sumbu perangkat: x ke kanan layar, y ke arah atas layar.
 * Menghadap utara  -> medan magnet searah +y -> 0°
 * Menghadap timur  -> utara ada di kiri (-x) -> 90°
 */
export function headingFromMagnetometer(x: number, y: number): number {
  return normalizeDegrees((Math.atan2(-x, y) * 180) / Math.PI);
}

/** Selisih sudut terkecil antara dua heading, hasil 0..180. */
export function headingDelta(a: number, b: number): number {
  const d = Math.abs(normalizeDegrees(a) - normalizeDegrees(b));
  return d > 180 ? 360 - d : d;
}
