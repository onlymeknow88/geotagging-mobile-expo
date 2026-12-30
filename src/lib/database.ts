import * as SQLite from 'expo-sqlite';

import {
  SEED_BLOCKS,
  SEED_JENIS,
  SEED_KETERANGAN,
  SEED_KONDISI,
  SEED_NAMA,
  SEED_PETAKS,
  SEED_SYNC_HISTORY,
  SEED_TAHAPANS,
  SEED_TANAMANS,
  SEED_USER,
} from './seed';
import type {
  Block,
  CameraSettings,
  JenisTanaman,
  KeteranganTanaman,
  KondisiTanaman,
  NamaTanaman,
  Petak,
  SyncHistory,
  Tahapan,
  Tanaman,
  User,
} from './types';

/**
 * SQLite lokal (geotag.db) — offline-first seperti desain awal.
 * 10 tabel master/transaksi + sync_history.
 */
let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

export function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (!dbPromise) dbPromise = initDb();
  return dbPromise;
}

async function initDb(): Promise<SQLite.SQLiteDatabase> {
  const db = await SQLite.openDatabaseAsync('geotag.db');
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY, name TEXT, email TEXT, password TEXT,
      is_active INTEGER DEFAULT 1, expired_at TEXT
    );
    CREATE TABLE IF NOT EXISTS tahapans (
      id INTEGER PRIMARY KEY, name TEXT, color TEXT, text_color TEXT
    );
    CREATE TABLE IF NOT EXISTS blocks (
      id INTEGER PRIMARY KEY, perusahaan_id INTEGER, perusahaan TEXT, initial TEXT,
      name TEXT, tahapan_id INTEGER, nama_lokasi TEXT, provinsi TEXT,
      kabupaten TEXT, kecamatan TEXT, nama_vendor TEXT
    );
    CREATE TABLE IF NOT EXISTS petaks (
      id INTEGER PRIMARY KEY, block_id INTEGER, name TEXT, luas_petak REAL,
      total_tanaman INTEGER, koordinat TEXT, svg_points TEXT
    );
    CREATE TABLE IF NOT EXISTS jenis_tanamans (id INTEGER PRIMARY KEY, name TEXT);
    CREATE TABLE IF NOT EXISTS nama_tanamans (
      id INTEGER PRIMARY KEY, jenis_tanaman_id INTEGER, name TEXT
    );
    CREATE TABLE IF NOT EXISTS kondisi_tanamans (
      id INTEGER PRIMARY KEY, name TEXT, color TEXT, text_color TEXT, dot TEXT
    );
    CREATE TABLE IF NOT EXISTS keterangan_tanamans (
      id INTEGER PRIMARY KEY, name TEXT, color TEXT, text_color TEXT
    );
    CREATE TABLE IF NOT EXISTS tanamans (
      id INTEGER PRIMARY KEY AUTOINCREMENT, parent_id INTEGER, petak_id INTEGER,
      nama_tanaman_id INTEGER, latitude REAL, longitude REAL, gps_direction REAL,
      gps_accuracy REAL, tinggi_tanaman INTEGER, kondisi_tanaman_id INTEGER,
      keterangan_tanaman_id INTEGER, barcode TEXT, catatan_tambahan TEXT,
      created_by TEXT, created_at TEXT, is_sync INTEGER DEFAULT 0,
      foto_uri TEXT, map_x REAL, map_y REAL
    );
    CREATE TABLE IF NOT EXISTS camera_settings (
      id INTEGER PRIMARY KEY CHECK (id = 1), custom_text TEXT,
      show_compass INTEGER, show_logo INTEGER, show_coordinates INTEGER,
      coord_format TEXT
    );
    CREATE TABLE IF NOT EXISTS sync_history (
      id TEXT PRIMARY KEY, timestamp TEXT, synced_count INTEGER, total_count INTEGER,
      duration TEXT, uploaded_files INTEGER, status TEXT, sample_ids TEXT
    );
  `);
  await seedIfEmpty(db);
  return db;
}

async function seedIfEmpty(db: SQLite.SQLiteDatabase): Promise<void> {
  const row = await db.getFirstAsync<{ c: number }>('SELECT COUNT(*) AS c FROM blocks');
  if (row && row.c > 0) return;

  await db.withTransactionAsync(async () => {
    await db.runAsync(
      'INSERT INTO users (id,name,email,password,is_active,expired_at) VALUES (?,?,?,?,?,?)',
      SEED_USER.id, SEED_USER.name, SEED_USER.email, SEED_USER.password,
      SEED_USER.isActive, SEED_USER.expiredAt,
    );
    for (const t of SEED_TAHAPANS)
      await db.runAsync('INSERT INTO tahapans VALUES (?,?,?,?)', t.id, t.name, t.color, t.textColor);
    for (const b of SEED_BLOCKS)
      await db.runAsync(
        'INSERT INTO blocks VALUES (?,?,?,?,?,?,?,?,?,?,?)',
        b.id, b.perusahaanId, b.perusahaan, b.initial, b.name, b.tahapanId,
        b.namaLokasi, b.provinsi, b.kabupaten, b.kecamatan, b.namaVendor,
      );
    for (const p of SEED_PETAKS)
      await db.runAsync(
        'INSERT INTO petaks VALUES (?,?,?,?,?,?,?)',
        p.id, p.blockId, p.name, p.luasPetak, p.totalTanaman, p.koordinat, p.svgPoints,
      );
    for (const j of SEED_JENIS)
      await db.runAsync('INSERT INTO jenis_tanamans VALUES (?,?)', j.id, j.name);
    for (const n of SEED_NAMA)
      await db.runAsync('INSERT INTO nama_tanamans VALUES (?,?,?)', n.id, n.jenisTanamanId, n.name);
    for (const k of SEED_KONDISI)
      await db.runAsync('INSERT INTO kondisi_tanamans VALUES (?,?,?,?,?)', k.id, k.name, k.color, k.textColor, k.dot);
    for (const k of SEED_KETERANGAN)
      await db.runAsync('INSERT INTO keterangan_tanamans VALUES (?,?,?,?)', k.id, k.name, k.color, k.textColor);
    for (const t of SEED_TANAMANS) await insertTanamanRow(db, t, true);
    for (const h of SEED_SYNC_HISTORY)
      await db.runAsync(
        'INSERT INTO sync_history VALUES (?,?,?,?,?,?,?,?)',
        h.id, h.timestamp, h.syncedCount, h.totalCount, h.duration,
        h.uploadedFiles, h.status, JSON.stringify(h.sampleIds),
      );
    await db.runAsync(
      'INSERT INTO camera_settings VALUES (1,?,?,?,?,?)',
      'GeoTagging Mobile', 1, 1, 1, 'basic1',
    );
  });
}

// ---------------------------------------------------------------------------
// Row mapping
// ---------------------------------------------------------------------------
type Row = Record<string, unknown>;
const num = (v: unknown) => (v == null ? 0 : Number(v));
const numOrNull = (v: unknown) => (v == null ? null : Number(v));
const str = (v: unknown) => (v == null ? '' : String(v));
const strOrNull = (v: unknown) => (v == null ? null : String(v));

const mapUser = (r: Row): User => ({
  id: num(r.id), name: str(r.name), email: str(r.email),
  isActive: num(r.is_active), expiredAt: strOrNull(r.expired_at),
});
const mapBlock = (r: Row): Block => ({
  id: num(r.id), perusahaanId: num(r.perusahaan_id), perusahaan: str(r.perusahaan),
  initial: str(r.initial), name: str(r.name), tahapanId: num(r.tahapan_id),
  namaLokasi: str(r.nama_lokasi), provinsi: str(r.provinsi), kabupaten: str(r.kabupaten),
  kecamatan: str(r.kecamatan), namaVendor: str(r.nama_vendor),
});
const mapPetak = (r: Row): Petak => ({
  id: num(r.id), blockId: num(r.block_id), name: str(r.name), luasPetak: num(r.luas_petak),
  totalTanaman: num(r.total_tanaman), koordinat: str(r.koordinat), svgPoints: str(r.svg_points),
});
const mapTanaman = (r: Row): Tanaman => ({
  id: num(r.id), parentId: numOrNull(r.parent_id), petakId: num(r.petak_id),
  namaTanamanId: num(r.nama_tanaman_id), latitude: num(r.latitude), longitude: num(r.longitude),
  gpsDirection: num(r.gps_direction), gpsAccuracy: numOrNull(r.gps_accuracy),
  tinggiTanaman: num(r.tinggi_tanaman), kondisiTanamanId: num(r.kondisi_tanaman_id),
  keteranganTanamanId: num(r.keterangan_tanaman_id), barcode: str(r.barcode),
  catatanTambahan: str(r.catatan_tambahan), createdBy: str(r.created_by),
  createdAt: str(r.created_at), isSync: num(r.is_sync) === 1 ? 1 : 0,
  fotoUri: strOrNull(r.foto_uri), mapX: numOrNull(r.map_x), mapY: numOrNull(r.map_y),
});
const mapHistory = (r: Row): SyncHistory => ({
  id: str(r.id), timestamp: str(r.timestamp), syncedCount: num(r.synced_count),
  totalCount: num(r.total_count), duration: str(r.duration),
  uploadedFiles: num(r.uploaded_files), status: str(r.status),
  sampleIds: JSON.parse(str(r.sample_ids) || '[]') as number[],
});

export interface AllData {
  user: User | null;
  tahapans: Tahapan[];
  blocks: Block[];
  petaks: Petak[];
  jenisTanamans: JenisTanaman[];
  namaTanamans: NamaTanaman[];
  kondisiTanamans: KondisiTanaman[];
  keteranganTanamans: KeteranganTanaman[];
  tanamans: Tanaman[];
  syncHistory: SyncHistory[];
  cameraSettings: CameraSettings;
}

export async function loadAll(): Promise<AllData> {
  const db = await getDb();
  const [user, tahapans, blocks, petaks, jenis, nama, kondisi, keterangan, tanamans, history, settings] =
    await Promise.all([
      db.getFirstAsync<Row>('SELECT * FROM users WHERE is_active = 1 LIMIT 1'),
      db.getAllAsync<Row>('SELECT * FROM tahapans ORDER BY id'),
      db.getAllAsync<Row>('SELECT * FROM blocks ORDER BY id'),
      db.getAllAsync<Row>('SELECT * FROM petaks ORDER BY id'),
      db.getAllAsync<Row>('SELECT * FROM jenis_tanamans ORDER BY id'),
      db.getAllAsync<Row>('SELECT * FROM nama_tanamans ORDER BY id'),
      db.getAllAsync<Row>('SELECT * FROM kondisi_tanamans ORDER BY id'),
      db.getAllAsync<Row>('SELECT * FROM keterangan_tanamans ORDER BY id'),
      db.getAllAsync<Row>('SELECT * FROM tanamans ORDER BY id'),
      db.getAllAsync<Row>('SELECT * FROM sync_history ORDER BY timestamp DESC'),
      db.getFirstAsync<Row>('SELECT * FROM camera_settings WHERE id = 1'),
    ]);

  return {
    user: user ? mapUser(user) : null,
    tahapans: tahapans.map((r) => ({ id: num(r.id), name: str(r.name), color: str(r.color), textColor: str(r.text_color) })),
    blocks: blocks.map(mapBlock),
    petaks: petaks.map(mapPetak),
    jenisTanamans: jenis.map((r) => ({ id: num(r.id), name: str(r.name) })),
    namaTanamans: nama.map((r) => ({ id: num(r.id), jenisTanamanId: num(r.jenis_tanaman_id), name: str(r.name) })),
    kondisiTanamans: kondisi.map((r) => ({ id: num(r.id), name: str(r.name), color: str(r.color), textColor: str(r.text_color), dot: str(r.dot) })),
    keteranganTanamans: keterangan.map((r) => ({ id: num(r.id), name: str(r.name), color: str(r.color), textColor: str(r.text_color) })),
    tanamans: tanamans.map(mapTanaman),
    syncHistory: history.map(mapHistory),
    cameraSettings: {
      customText: str(settings?.custom_text) || 'GeoTagging Mobile',
      showCompass: num(settings?.show_compass ?? 1) === 1,
      showLogo: num(settings?.show_logo ?? 1) === 1,
      showCoordinates: num(settings?.show_coordinates ?? 1) === 1,
      coordFormat: (str(settings?.coord_format) || 'basic1') as CameraSettings['coordFormat'],
    },
  };
}

// ---------------------------------------------------------------------------
// Mutasi
// ---------------------------------------------------------------------------
async function insertTanamanRow(
  db: SQLite.SQLiteDatabase,
  t: Omit<Tanaman, 'id'> & { id?: number },
  keepId = false,
): Promise<number> {
  const result = await db.runAsync(
    `INSERT INTO tanamans (${keepId ? 'id,' : ''}parent_id,petak_id,nama_tanaman_id,latitude,longitude,
      gps_direction,gps_accuracy,tinggi_tanaman,kondisi_tanaman_id,keterangan_tanaman_id,
      barcode,catatan_tambahan,created_by,created_at,is_sync,foto_uri,map_x,map_y)
     VALUES (${keepId ? '?,' : ''}?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
    ...(keepId ? [t.id ?? null] : []),
    t.parentId, t.petakId, t.namaTanamanId, t.latitude, t.longitude,
    t.gpsDirection, t.gpsAccuracy, t.tinggiTanaman, t.kondisiTanamanId,
    t.keteranganTanamanId, t.barcode, t.catatanTambahan, t.createdBy,
    t.createdAt, t.isSync, t.fotoUri, t.mapX, t.mapY,
  );
  return result.lastInsertRowId;
}

export async function insertTanaman(t: Omit<Tanaman, 'id'>): Promise<number> {
  const db = await getDb();
  return insertTanamanRow(db, t);
}

export async function updateTanamanDraft(
  id: number,
  patch: { tinggiTanaman: number; kondisiTanamanId: number; catatanTambahan: string },
): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    'UPDATE tanamans SET tinggi_tanaman = ?, kondisi_tanaman_id = ?, catatan_tambahan = ? WHERE id = ?',
    patch.tinggiTanaman, patch.kondisiTanamanId, patch.catatanTambahan, id,
  );
}

export async function deleteTanaman(id: number): Promise<void> {
  const db = await getDb();
  await db.runAsync('DELETE FROM tanamans WHERE id = ?', id);
}

export async function setSyncFlag(ids: number[], isSync: 0 | 1): Promise<void> {
  if (ids.length === 0) return;
  const db = await getDb();
  const placeholders = ids.map(() => '?').join(',');
  await db.runAsync(`UPDATE tanamans SET is_sync = ? WHERE id IN (${placeholders})`, isSync, ...ids);
}

export async function addSyncHistory(h: SyncHistory): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    'INSERT OR REPLACE INTO sync_history VALUES (?,?,?,?,?,?,?,?)',
    h.id, h.timestamp, h.syncedCount, h.totalCount, h.duration,
    h.uploadedFiles, h.status, JSON.stringify(h.sampleIds),
  );
}

export async function saveCameraSettings(s: CameraSettings): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    `INSERT INTO camera_settings (id,custom_text,show_compass,show_logo,show_coordinates,coord_format)
     VALUES (1,?,?,?,?,?)
     ON CONFLICT(id) DO UPDATE SET custom_text=excluded.custom_text,
       show_compass=excluded.show_compass, show_logo=excluded.show_logo,
       show_coordinates=excluded.show_coordinates, coord_format=excluded.coord_format`,
    s.customText, s.showCompass ? 1 : 0, s.showLogo ? 1 : 0,
    s.showCoordinates ? 1 : 0, s.coordFormat,
  );
}

/** Login offline terhadap tabel users lokal (signInActionSqlite di desain awal). */
export async function signInSqlite(email: string, password: string): Promise<User | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<Row>(
    'SELECT * FROM users WHERE lower(email) = lower(?) AND password = ? LIMIT 1',
    email.trim(), password,
  );
  if (!row) return null;
  await db.runAsync('UPDATE users SET is_active = 1 WHERE id = ?', num(row.id));
  return mapUser(row);
}

export async function signOutSqlite(): Promise<void> {
  const db = await getDb();
  await db.runAsync('UPDATE users SET is_active = 0');
}
