import type { CoordFormat } from '../helper/coordinate';

export type { CoordFormat };

export interface User {
  id: number;
  name: string;
  email: string;
  isActive: number;
  expiredAt: string | null;
}

export interface Tahapan {
  id: number;
  name: string;
  color: string;
  textColor: string;
}

export interface Block {
  id: number;
  perusahaanId: number;
  perusahaan: string;
  initial: string;
  name: string;
  tahapanId: number;
  namaLokasi: string;
  provinsi: string;
  kabupaten: string;
  kecamatan: string;
  namaVendor: string;
}

export interface Petak {
  id: number;
  blockId: number;
  name: string;
  luasPetak: number;
  totalTanaman: number;
  koordinat: string;
  /** Titik poligon untuk peta SVG lokal, format "x,y x,y ..." (viewBox 360x300). */
  svgPoints: string;
}

export interface JenisTanaman {
  id: number;
  name: string;
}

export interface NamaTanaman {
  id: number;
  jenisTanamanId: number;
  name: string;
}

export interface KondisiTanaman {
  id: number;
  name: string;
  color: string;
  textColor: string;
  dot: string;
}

export interface KeteranganTanaman {
  id: number;
  name: string;
  color: string;
  textColor: string;
}

export interface Tanaman {
  id: number;
  parentId: number | null;
  petakId: number;
  namaTanamanId: number;
  latitude: number;
  longitude: number;
  /** Arah kompas saat foto diambil, derajat 0..359 dari utara. */
  gpsDirection: number;
  gpsAccuracy: number | null;
  tinggiTanaman: number;
  kondisiTanamanId: number;
  keteranganTanamanId: number;
  barcode: string;
  catatanTambahan: string;
  createdBy: string;
  createdAt: string;
  isSync: 0 | 1;
  /** URI file foto lokal (watermark sudah terbakar) atau URL blob setelah sync. */
  fotoUri: string | null;
  mapX: number | null;
  mapY: number | null;
}

export interface SyncHistory {
  id: string;
  timestamp: string;
  syncedCount: number;
  totalCount: number;
  duration: string;
  uploadedFiles: number;
  status: string;
  sampleIds: number[];
}

export interface CameraSettings {
  customText: string;
  showCompass: boolean;
  showLogo: boolean;
  showCoordinates: boolean;
  coordFormat: CoordFormat;
}

/** Hasil jepretan kamera geo-tag, diteruskan ke TanamanForm. */
export interface GeoTagPhoto {
  uri: string;
  latitude: number;
  longitude: number;
  accuracy: number | null;
  altitude: number | null;
  /** Heading kompas (true north bila tersedia) saat shutter ditekan. */
  heading: number;
  headingSource: 'true' | 'magnetic' | 'magnetometer' | null;
  capturedAt: string;
}

/** Draft form tanaman yang hidup di store supaya selamat saat pindah ke kamera. */
export interface FormDraft {
  parentId: number | null;
  blockId: number;
  petakId: number;
  jenisTanamanId: number;
  namaTanamanId: number;
  tinggiTanaman: string;
  kondisiTanamanId: number;
  keteranganTanamanId: number;
  catatanTambahan: string;
  manualBarcode: string;
  photo: GeoTagPhoto | null;
}
