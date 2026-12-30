import * as Location from 'expo-location';
import { useCallback, useEffect, useRef, useState } from 'react';

export interface CoordinatesState {
  latitude: number | null;
  longitude: number | null;
  /** Akurasi horizontal dalam meter (makin kecil makin baik). */
  accuracy: number | null;
  altitude: number | null;
  altitudeAccuracy: number | null;
  speed: number | null;
  /** Timestamp bacaan GPS (ms epoch). */
  timestamp: number | null;
  permission: 'granted' | 'denied' | 'undetermined';
  servicesEnabled: boolean;
  loading: boolean;
  error: string | null;
  /** Paksa ambil posisi terbaru sekarang juga. */
  refresh: () => Promise<void>;
}

/**
 * Koordinat GPS native: watchPositionAsync akurasi tinggi selama hook aktif,
 * plus refresh manual. Dipakai layar kamera dan form untuk geo-tag.
 */
export function useCoordinates(enabled = true): CoordinatesState {
  const [coords, setCoords] = useState<Omit<CoordinatesState, 'refresh'>>({
    latitude: null,
    longitude: null,
    accuracy: null,
    altitude: null,
    altitudeAccuracy: null,
    speed: null,
    timestamp: null,
    permission: 'undetermined',
    servicesEnabled: true,
    loading: true,
    error: null,
  });
  const mountedRef = useRef(true);

  const apply = useCallback((pos: Location.LocationObject) => {
    if (!mountedRef.current) return;
    setCoords((prev) => ({
      ...prev,
      latitude: pos.coords.latitude,
      longitude: pos.coords.longitude,
      accuracy: pos.coords.accuracy,
      altitude: pos.coords.altitude,
      altitudeAccuracy: pos.coords.altitudeAccuracy,
      speed: pos.coords.speed,
      timestamp: pos.timestamp,
      loading: false,
      error: null,
    }));
  }, []);

  const refresh = useCallback(async () => {
    setCoords((prev) => ({ ...prev, loading: true }));
    try {
      const pos = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Highest,
      });
      apply(pos);
    } catch (e) {
      if (!mountedRef.current) return;
      setCoords((prev) => ({
        ...prev,
        loading: false,
        error: e instanceof Error ? e.message : 'Gagal mengambil posisi GPS.',
      }));
    }
  }, [apply]);

  useEffect(() => {
    mountedRef.current = true;
    if (!enabled) return;
    let sub: Location.LocationSubscription | null = null;
    let cancelled = false;

    (async () => {
      const servicesEnabled = await Location.hasServicesEnabledAsync().catch(() => true);
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (cancelled) return;
      setCoords((prev) => ({
        ...prev,
        servicesEnabled,
        permission: status === 'granted' ? 'granted' : 'denied',
        loading: status === 'granted',
        error:
          status !== 'granted'
            ? 'Izin lokasi ditolak. Aktifkan izin lokasi untuk koordinat GPS.'
            : !servicesEnabled
              ? 'Layanan lokasi (GPS) perangkat mati.'
              : null,
      }));
      if (status !== 'granted') return;

      // Posisi terakhir yang diketahui tampil duluan, lalu watch memperbarui.
      const last = await Location.getLastKnownPositionAsync().catch(() => null);
      if (last && !cancelled) apply(last);

      sub = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          timeInterval: 1000,
          distanceInterval: 1,
        },
        apply,
      );
    })().catch((e: unknown) => {
      if (!cancelled) {
        setCoords((prev) => ({
          ...prev,
          loading: false,
          error: e instanceof Error ? e.message : 'Gagal memulai GPS.',
        }));
      }
    });

    return () => {
      cancelled = true;
      mountedRef.current = false;
      sub?.remove();
    };
  }, [enabled, apply]);

  return { ...coords, refresh };
}
