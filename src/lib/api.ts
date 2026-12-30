import type { Tanaman } from './types';

/**
 * Klien API server. Base URL diisi lewat EXPO_PUBLIC_API_BASE_URL (.env).
 * Selama kosong, aplikasi berjalan mode demo lokal: sync hanya menandai
 * isSync = 1 di SQLite dan mencatat riwayat, tanpa unggah ke server.
 * Isi base URL untuk mengaktifkan unggah batch POST /tanaman yang sebenarnya.
 */
export const API_BASE_URL = (process.env.EXPO_PUBLIC_API_BASE_URL ?? '').replace(/\/$/, '');
export const isApiConfigured = API_BASE_URL.length > 0;

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  if (!isApiConfigured) throw new Error('EXPO_PUBLIC_API_BASE_URL belum diisi');
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) },
  });
  if (!res.ok) throw new Error(`API ${path} gagal: HTTP ${res.status}`);
  return (await res.json()) as T;
}

/** Unggah batch tanaman draft ke server. Mengembalikan id yang diterima server. */
export async function uploadTanamanBatch(tanamans: Tanaman[]): Promise<number[]> {
  const payload = tanamans.map((t) => ({
    id: t.id,
    parent_id: t.parentId,
    petak_id: t.petakId,
    nama_tanaman_id: t.namaTanamanId,
    latitude: t.latitude,
    longitude: t.longitude,
    gps_direction: Math.round(t.gpsDirection),
    tinggi_tanaman: t.tinggiTanaman,
    kondisi_tanaman_id: t.kondisiTanamanId,
    keterangan_tanaman_id: t.keteranganTanamanId,
    barcode: t.barcode,
    catatan_tambahan: t.catatanTambahan,
    created_at: t.createdAt,
    foto_uri: t.fotoUri,
  }));
  const result = await request<{ accepted_ids?: number[] }>('/tanaman', {
    method: 'POST',
    body: JSON.stringify({ tanamans: payload }),
  });
  return result.accepted_ids ?? tanamans.map((t) => t.id);
}

/** Tarik master data (dipakai SyncLoading bila API terkonfigurasi). */
export async function pullMasterData(): Promise<Record<string, unknown[]>> {
  return request<Record<string, unknown[]>>('/master-data');
}
