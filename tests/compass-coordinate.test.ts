import assert from 'node:assert/strict';

import { generateBarcode } from '../src/helper/barcode.ts';
import {
  directionLabel,
  headingDelta,
  headingFromMagnetometer,
  normalizeDegrees,
  smoothHeading,
} from '../src/helper/compass.ts';
import {
  bearingDegrees,
  formatCoordinates,
  haversineMeters,
  toDMS,
} from '../src/helper/coordinate.ts';
import { buildCsv } from '../src/helper/csv.ts';

// Kompas
assert.equal(normalizeDegrees(-10), 350);
assert.equal(normalizeDegrees(370), 10);
assert.equal(directionLabel(0), 'U');
assert.equal(directionLabel(22), 'U');
assert.equal(directionLabel(23), 'TL');
assert.equal(directionLabel(90), 'T');
assert.equal(directionLabel(180), 'S');
assert.equal(directionLabel(359), 'U');
assert.equal(headingDelta(359, 1), 2);
// Smoothing sirkular tidak berputar balik melewati 0°
assert.ok(Math.abs(smoothHeading(359, 1, 0.5) - 0) < 0.001);
assert.ok(Math.abs(smoothHeading(10, 350, 0.5) - 0) < 0.001);
// Magnetometer: menghadap utara (medan +y) = 0°, timur (utara di -x) = 90°
assert.ok(Math.abs(headingFromMagnetometer(0, 1) - 0) < 0.001);
assert.ok(Math.abs(headingFromMagnetometer(-1, 0) - 90) < 0.001);
assert.ok(Math.abs(headingFromMagnetometer(0, -1) - 180) < 0.001);
assert.ok(Math.abs(headingFromMagnetometer(1, 0) - 270) < 0.001);

// Koordinat
assert.equal(formatCoordinates(0.125, 100.125, 4.2, 'basic'), '0.12500, 100.12500');
assert.equal(
  formatCoordinates(0.125, 100.125, 4.2, 'basic1'),
  '0.12500, 100.12500 (±4.2m)',
);
assert.equal(
  formatCoordinates(0.125, 100.125, null, 'dd1'),
  'Lat 0.125000° | Lng 100.125000°',
);
assert.equal(toDMS(0.125, true), `0°7'30.0"N`);
assert.equal(toDMS(100.125, false), `100°7'30.0"E`);
// Jarak & bearing: 0.01° lintang ≈ 1112 m ke utara
const dist = haversineMeters(0.1, 100.1, 0.11, 100.1);
assert.ok(dist > 1100 && dist < 1125, `jarak ${dist}`);
assert.ok(Math.abs(bearingDegrees(0.1, 100.1, 0.11, 100.1) - 0) < 0.01);
assert.ok(Math.abs(bearingDegrees(0.1, 100.1, 0.1, 100.11) - 90) < 0.01);

// Barcode 5 segmen
assert.equal(generateBarcode('BLA', 1, 101, 1, 5), 'BLA001010100010005');

// CSV pemisah ';' + quoting
const csv = buildCsv(['id', 'catatan'], [[1, 'a;b'], [2, 'biasa']]);
assert.ok(csv.includes('1;"a;b"'));
assert.ok(csv.includes('2;biasa'));

console.log('Semua test helper kompas/koordinat lulus.');
