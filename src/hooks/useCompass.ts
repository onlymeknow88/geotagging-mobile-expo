import * as Location from 'expo-location';
import { Magnetometer } from 'expo-sensors';
import { useEffect, useRef, useState } from 'react';

import {
  directionLabel,
  directionLabelLong,
  headingFromMagnetometer,
  normalizeDegrees,
  smoothHeading,
} from '../helper/compass';

export type HeadingSource = 'true' | 'magnetic' | 'magnetometer' | null;

export interface CompassState {
  /** Heading terhaluskan 0..359, null bila belum ada bacaan. */
  heading: number | null;
  /** Heading mentah terakhir sebelum smoothing. */
  rawHeading: number | null;
  trueHeading: number | null;
  magHeading: number | null;
  source: HeadingSource;
  /** Akurasi dari OS (Android 0..3, iOS derajat). */
  accuracy: number | null;
  /** true bila akurasi rendah — pengguna perlu kalibrasi gerakan angka 8. */
  needsCalibration: boolean;
  permission: 'granted' | 'denied' | 'undetermined';
  error: string | null;
  label: string;
  labelLong: string;
}

/**
 * Kompas native.
 *
 * Sumber utama: Location.watchHeadingAsync — OS menggabungkan magnetometer +
 * accelerometer (dan deklinasi untuk true heading), jadi heading tetap benar
 * saat HP tegak seperti memegang kamera. Bila izin lokasi ditolak atau
 * heading OS tidak tersedia, jatuh ke Magnetometer mentah (expo-sensors)
 * dengan rumus headingFromMagnetometer.
 */
export function useCompass(enabled = true): CompassState {
  const [heading, setHeading] = useState<number | null>(null);
  const [rawHeading, setRawHeading] = useState<number | null>(null);
  const [trueHeading, setTrueHeading] = useState<number | null>(null);
  const [magHeading, setMagHeading] = useState<number | null>(null);
  const [source, setSource] = useState<HeadingSource>(null);
  const [accuracy, setAccuracy] = useState<number | null>(null);
  const [permission, setPermission] = useState<CompassState['permission']>('undetermined');
  const [error, setError] = useState<string | null>(null);
  const smoothedRef = useRef<number | null>(null);

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    let headingSub: Location.LocationSubscription | null = null;
    let magSub: { remove: () => void } | null = null;

    const push = (value: number, src: HeadingSource) => {
      if (cancelled || !Number.isFinite(value) || value < 0) return;
      const raw = normalizeDegrees(value);
      smoothedRef.current = smoothHeading(smoothedRef.current, raw, 0.25);
      setRawHeading(raw);
      setHeading(smoothedRef.current);
      setSource(src);
    };

    const startMagnetometer = async () => {
      const available = await Magnetometer.isAvailableAsync().catch(() => false);
      if (!available || cancelled) {
        if (!cancelled) setError('Sensor magnetometer tidak tersedia di perangkat ini.');
        return;
      }
      Magnetometer.setUpdateInterval(100);
      magSub = Magnetometer.addListener(({ x, y }) => {
        push(headingFromMagnetometer(x, y), 'magnetometer');
      });
    };

    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (cancelled) return;
      setPermission(status === 'granted' ? 'granted' : 'denied');
      if (status !== 'granted') {
        await startMagnetometer();
        return;
      }
      try {
        headingSub = await Location.watchHeadingAsync(
          (h) => {
            setTrueHeading(h.trueHeading >= 0 ? normalizeDegrees(h.trueHeading) : null);
            setMagHeading(h.magHeading >= 0 ? normalizeDegrees(h.magHeading) : null);
            setAccuracy(h.accuracy);
            if (h.trueHeading >= 0) push(h.trueHeading, 'true');
            else if (h.magHeading >= 0) push(h.magHeading, 'magnetic');
          },
          () => {
            void startMagnetometer();
          },
        );
      } catch {
        await startMagnetometer();
      }
    })();

    return () => {
      cancelled = true;
      headingSub?.remove();
      magSub?.remove();
    };
  }, [enabled]);

  return {
    heading,
    rawHeading,
    trueHeading,
    magHeading,
    source,
    accuracy,
    needsCalibration: accuracy != null && accuracy >= 0 && accuracy < 2 && source !== 'magnetometer',
    permission,
    error,
    label: heading == null ? '-' : directionLabel(heading),
    labelLong: heading == null ? '-' : directionLabelLong(heading),
  };
}
