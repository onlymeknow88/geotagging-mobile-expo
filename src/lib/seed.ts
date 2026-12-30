import type {
  Block,
  JenisTanaman,
  KeteranganTanaman,
  KondisiTanaman,
  NamaTanaman,
  Petak,
  SyncHistory,
  Tahapan,
  Tanaman,
} from './types';

/**
 * Fictional demo seed data, inserted when the SQLite tables are empty.
 * All names, locations, vendors, and coordinates below are made up for
 * demonstration only and do not refer to any real site or organization.
 * In production this data would be replaced by master data from the API.
 * Demo account: demo@example.com / demo1234 (see README).
 */
export const SEED_USER = {
  id: 1,
  name: 'Demo Operator',
  email: 'demo@example.com',
  password: 'demo1234',
  isActive: 1,
  expiredAt: '2027-06-30',
};

export const SEED_TAHAPANS: Tahapan[] = [
  { id: 1, name: 'Penanaman', color: '#DCFCE7', textColor: '#166534' },
  { id: 2, name: 'Pemeliharaan P1', color: '#E0F2FE', textColor: '#0369A1' },
  { id: 3, name: 'Pemeliharaan P2', color: '#FEF3C7', textColor: '#B45309' },
];

export const SEED_BLOCKS: Block[] = [
  {
    id: 1, perusahaanId: 101, perusahaan: 'Ayah2Ngoding', initial: 'BLA',
    name: 'Block A — North Demo Area', tahapanId: 1,
    namaLokasi: 'Demo Subdistrict North, Demo District', provinsi: 'Demo Province',
    kabupaten: 'Demo District', kecamatan: 'Demo Subdistrict North', namaVendor: 'Demo Vendor A',
  },
  {
    id: 2, perusahaanId: 101, perusahaan: 'Ayah2Ngoding', initial: 'BLB',
    name: 'Block B — East Demo Area', tahapanId: 2,
    namaLokasi: 'Demo Subdistrict East, Demo District', provinsi: 'Demo Province',
    kabupaten: 'Demo District', kecamatan: 'Demo Subdistrict East', namaVendor: 'Demo Vendor B',
  },
  {
    id: 3, perusahaanId: 101, perusahaan: 'Ayah2Ngoding', initial: 'BLC',
    name: 'Block C — South Demo Area', tahapanId: 3,
    namaLokasi: 'Demo Subdistrict South, Demo District', provinsi: 'Demo Province',
    kabupaten: 'Demo District', kecamatan: 'Demo Subdistrict South', namaVendor: 'Demo Vendor C',
  },
];

export const SEED_PETAKS: Petak[] = [
  { id: 101, blockId: 1, name: 'Petak A-01 (Demo)', luasPetak: 12.4, totalTanaman: 620, koordinat: '0.1000, 100.1000', svgPoints: '40,60 155,40 175,135 65,155' },
  { id: 102, blockId: 1, name: 'Petak A-02 (Demo)', luasPetak: 9.8, totalTanaman: 490, koordinat: '0.1020, 100.1040', svgPoints: '165,42 290,55 275,155 182,138' },
  { id: 103, blockId: 1, name: 'Petak A-03 (Demo)', luasPetak: 15.2, totalTanaman: 760, koordinat: '0.0960, 100.1020', svgPoints: '72,162 272,165 255,255 95,245' },
  { id: 201, blockId: 2, name: 'Petak B-01 (Demo)', luasPetak: 11.0, totalTanaman: 550, koordinat: '0.2000, 100.2000', svgPoints: '45,55 185,48 165,175 55,160' },
  { id: 202, blockId: 2, name: 'Petak B-02 (Demo)', luasPetak: 14.5, totalTanaman: 725, koordinat: '0.1960, 100.2060', svgPoints: '192,52 315,75 295,220 172,182' },
  { id: 301, blockId: 3, name: 'Petak C-01 (Demo)', luasPetak: 18.0, totalTanaman: 900, koordinat: '-0.1000, 100.3000', svgPoints: '50,50 220,45 205,155 60,170' },
  { id: 302, blockId: 3, name: 'Petak C-02 (Demo)', luasPetak: 10.6, totalTanaman: 530, koordinat: '-0.1040, 100.3060', svgPoints: '130,175 305,130 315,245 145,255' },
];

export const SEED_JENIS: JenisTanaman[] = [
  { id: 1, name: 'Kayu-kayuan' },
  { id: 2, name: 'MPTS / Buah' },
  { id: 3, name: 'Penutup Tanah' },
];

export const SEED_NAMA: NamaTanaman[] = [
  { id: 1, jenisTanamanId: 1, name: 'Meranti Merah' },
  { id: 2, jenisTanamanId: 1, name: 'Ulin (Kayu Besi)' },
  { id: 3, jenisTanamanId: 1, name: 'Sengon' },
  { id: 4, jenisTanamanId: 1, name: 'Mahoni' },
  { id: 5, jenisTanamanId: 2, name: 'Durian Lokal' },
  { id: 6, jenisTanamanId: 2, name: 'Petai' },
  { id: 7, jenisTanamanId: 2, name: 'Kemiri' },
  { id: 8, jenisTanamanId: 3, name: 'Mucuna Bracteata' },
];

export const SEED_KONDISI: KondisiTanaman[] = [
  { id: 1, name: 'Sehat', color: '#DCFCE7', textColor: '#15803D', dot: '#16A34A' },
  { id: 2, name: 'Merana', color: '#FEF3C7', textColor: '#B45309', dot: '#D97706' },
  { id: 3, name: 'Mati', color: '#FEE2E2', textColor: '#B91C1C', dot: '#DC2626' },
];

export const SEED_KETERANGAN: KeteranganTanaman[] = [
  { id: 1, name: 'Tanam Baru', color: '#CCFBF1', textColor: '#0F766E' },
  { id: 2, name: 'Sulaman', color: '#E0E7FF', textColor: '#4338CA' },
  { id: 3, name: 'Monitoring', color: '#F3E8FF', textColor: '#7E22CE' },
];

const baseTanaman = {
  gpsAccuracy: 4.2,
  createdBy: 'Demo Operator',
  fotoUri: null,
};

export const SEED_TANAMANS: Tanaman[] = [
  { ...baseTanaman, id: 1, parentId: null, petakId: 101, namaTanamanId: 1, latitude: 0.10012, longitude: 100.10021, gpsDirection: 42, tinggiTanaman: 145, kondisiTanamanId: 1, keteranganTanamanId: 1, barcode: 'BLA001010100010001', catatanTambahan: 'Pertumbuhan tunas sangat baik, tanah lembab.', createdAt: '2025-01-20 09:15:00', isSync: 1, mapX: 95, mapY: 92 },
  { ...baseTanaman, id: 2, parentId: 1, petakId: 101, namaTanamanId: 1, latitude: 0.10013, longitude: 100.10022, gpsDirection: 45, tinggiTanaman: 162, kondisiTanamanId: 1, keteranganTanamanId: 3, barcode: 'BLA001010100010001', catatanTambahan: 'Monitoring berkala: tambah tinggi +17cm.', createdAt: '2025-01-24 10:30:00', isSync: 1, mapX: 98, mapY: 95 },
  { ...baseTanaman, id: 3, parentId: null, petakId: 101, namaTanamanId: 2, latitude: 0.10045, longitude: 100.10078, gpsDirection: 118, tinggiTanaman: 98, kondisiTanamanId: 2, keteranganTanamanId: 1, barcode: 'BLA001010100010002', catatanTambahan: 'Daun agak menguning, perlu pemupukan susulan.', createdAt: '2025-01-21 11:05:00', isSync: 1, mapX: 138, mapY: 85 },
  { ...baseTanaman, id: 4, parentId: null, petakId: 101, namaTanamanId: 5, latitude: 0.09989, longitude: 100.10010, gpsDirection: 205, tinggiTanaman: 65, kondisiTanamanId: 3, keteranganTanamanId: 2, barcode: 'BLA001010100010003', catatanTambahan: 'Bibit mati terkena genangan, dijadwalkan sulam.', createdAt: '2025-01-22 14:20:00', isSync: 0, mapX: 112, mapY: 128 },
  { ...baseTanaman, id: 5, parentId: null, petakId: 101, namaTanamanId: 3, latitude: 0.10002, longitude: 100.10112, gpsDirection: 310, tinggiTanaman: 185, kondisiTanamanId: 1, keteranganTanamanId: 1, barcode: 'BLA001010100010004', catatanTambahan: 'Tajuk rimbun, bebas gulma.', createdAt: '2025-01-25 08:40:00', isSync: 0, mapX: 152, mapY: 115 },
  { ...baseTanaman, id: 6, parentId: null, petakId: 102, namaTanamanId: 6, latitude: 0.10282, longitude: 100.10491, gpsDirection: 88, tinggiTanaman: 130, kondisiTanamanId: 1, keteranganTanamanId: 1, barcode: 'BLA001010200010001', catatanTambahan: 'Lokasi dekat anak sungai, kelembaban optimal.', createdAt: '2025-01-23 13:12:00', isSync: 1, mapX: 225, mapY: 98 },
  { ...baseTanaman, id: 7, parentId: null, petakId: 201, namaTanamanId: 4, latitude: 0.20005, longitude: 100.20008, gpsDirection: 154, tinggiTanaman: 112, kondisiTanamanId: 1, keteranganTanamanId: 2, barcode: 'BLB002020100010001', catatanTambahan: 'Hasil sulaman P1 tumbuh tegak.', createdAt: '2025-01-24 15:45:00', isSync: 0, mapX: 110, mapY: 110 },
];

export const SEED_SYNC_HISTORY: SyncHistory[] = [
  { id: 'sync-1', timestamp: '2025-01-24 16:40:12', syncedCount: 4, totalCount: 4, duration: '6.4 detik', uploadedFiles: 4, status: 'Sukses', sampleIds: [1, 2, 3, 6] },
  { id: 'sync-2', timestamp: '2025-01-21 17:15:05', syncedCount: 2, totalCount: 2, duration: '3.8 detik', uploadedFiles: 2, status: 'Sukses', sampleIds: [1, 3] },
];
