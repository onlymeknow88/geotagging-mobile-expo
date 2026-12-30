import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import { generateBarcode } from '../helper/barcode';
import { nowSqlite } from '../helper/format';
import { isApiConfigured, uploadTanamanBatch } from './api';
import * as db from './database';
import type {
  Block,
  CameraSettings,
  FormDraft,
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

interface StoreState {
  ready: boolean;
  loadError: string | null;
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
  isOnline: boolean;
  setOnline: (v: boolean) => void;
  unsyncedCount: number;

  // Draft form + penomoran barcode
  draft: FormDraft;
  setDraft: (patch: Partial<FormDraft>) => void;
  resetDraft: (blockId: number, petakId: number) => void;
  jalurNumber: number;
  setJalurNumber: (n: number) => void;
  seqNumber: number;
  setSeqNumber: (n: number) => void;
  autoIncrementSeq: boolean;
  setAutoIncrementSeq: (v: boolean) => void;

  // Aksi
  refresh: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<boolean>;
  signOut: () => Promise<void>;
  saveDraftTanaman: () => Promise<Tanaman>;
  updateTanaman: (
    id: number,
    patch: { tinggiTanaman: number; kondisiTanamanId: number; catatanTambahan: string },
  ) => Promise<void>;
  removeTanaman: (id: number) => Promise<void>;
  removeTanamans: (ids: number[]) => Promise<void>;
  syncNow: () => Promise<{ count: number; mode: 'api' | 'demo' }>;
  restoreHistory: (historyId: string) => Promise<number>;
  updateCameraSettings: (patch: Partial<CameraSettings>) => Promise<void>;

  // Lookup helper
  getBlock: (id: number) => Block;
  getPetak: (id: number) => Petak;
  getTahapan: (id: number) => Tahapan;
  getNamaTanaman: (id: number) => NamaTanaman;
  getJenisTanaman: (id: number) => JenisTanaman;
  getKondisi: (id: number) => KondisiTanaman;
  getKeterangan: (id: number) => KeteranganTanaman;
}

const StoreContext = createContext<StoreState | null>(null);

const DEFAULT_SETTINGS: CameraSettings = {
  customText: 'GeoTagging Mobile',
  showCompass: true,
  showLogo: true,
  showCoordinates: true,
  coordFormat: 'basic1',
};

const emptyDraft = (blockId = 1, petakId = 101): FormDraft => ({
  parentId: null,
  blockId,
  petakId,
  jenisTanamanId: 1,
  namaTanamanId: 1,
  tinggiTanaman: '125',
  kondisiTanamanId: 1,
  keteranganTanamanId: 1,
  catatanTambahan: '',
  manualBarcode: '',
  photo: null,
});

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [tahapans, setTahapans] = useState<Tahapan[]>([]);
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [petaks, setPetaks] = useState<Petak[]>([]);
  const [jenisTanamans, setJenisTanamans] = useState<JenisTanaman[]>([]);
  const [namaTanamans, setNamaTanamans] = useState<NamaTanaman[]>([]);
  const [kondisiTanamans, setKondisiTanamans] = useState<KondisiTanaman[]>([]);
  const [keteranganTanamans, setKeteranganTanamans] = useState<KeteranganTanaman[]>([]);
  const [tanamans, setTanamans] = useState<Tanaman[]>([]);
  const [syncHistory, setSyncHistory] = useState<SyncHistory[]>([]);
  const [cameraSettings, setCameraSettings] = useState<CameraSettings>(DEFAULT_SETTINGS);
  const [isOnline, setOnline] = useState(true);
  const [draft, setDraftState] = useState<FormDraft>(() => emptyDraft());
  const [jalurNumber, setJalurNumber] = useState(1);
  const [seqNumber, setSeqNumber] = useState(5);
  const [autoIncrementSeq, setAutoIncrementSeq] = useState(true);

  const refresh = useCallback(async () => {
    const data = await db.loadAll();
    setUser(data.user);
    setTahapans(data.tahapans);
    setBlocks(data.blocks);
    setPetaks(data.petaks);
    setJenisTanamans(data.jenisTanamans);
    setNamaTanamans(data.namaTanamans);
    setKondisiTanamans(data.kondisiTanamans);
    setKeteranganTanamans(data.keteranganTanamans);
    setTanamans(data.tanamans);
    setSyncHistory(data.syncHistory);
    setCameraSettings(data.cameraSettings);
  }, []);

  useEffect(() => {
    refresh()
      .then(() => setReady(true))
      .catch((e: unknown) => {
        setLoadError(e instanceof Error ? e.message : 'Gagal membuka database lokal.');
        setReady(true);
      });
  }, [refresh]);

  const setDraft = useCallback((patch: Partial<FormDraft>) => {
    setDraftState((prev) => ({ ...prev, ...patch }));
  }, []);

  const resetDraft = useCallback((blockId: number, petakId: number) => {
    setDraftState(emptyDraft(blockId, petakId));
  }, []);

  const signIn = useCallback(
    async (email: string, password: string) => {
      const found = await db.signInSqlite(email, password);
      if (found) setUser(found);
      return found != null;
    },
    [],
  );

  const signOut = useCallback(async () => {
    await db.signOutSqlite();
    setUser(null);
  }, []);

  const saveDraftTanaman = useCallback(async (): Promise<Tanaman> => {
    const block = blocks.find((b) => b.id === draft.blockId) ?? blocks[0];
    const barcode =
      draft.manualBarcode ||
      generateBarcode(block.initial, draft.blockId, draft.petakId, jalurNumber, seqNumber);
    const photo = draft.photo;
    const created: Omit<Tanaman, 'id'> = {
      parentId: draft.parentId,
      petakId: draft.petakId,
      namaTanamanId: draft.namaTanamanId,
      latitude: photo?.latitude ?? 0,
      longitude: photo?.longitude ?? 0,
      gpsDirection: Math.round(photo?.heading ?? 0),
      gpsAccuracy: photo?.accuracy ?? null,
      tinggiTanaman: Number(draft.tinggiTanaman) || 0,
      kondisiTanamanId: draft.kondisiTanamanId,
      keteranganTanamanId: draft.keteranganTanamanId,
      barcode,
      catatanTambahan: draft.catatanTambahan || 'Pendataan lapangan via GeoTagging Mobile.',
      createdBy: user?.name ?? 'Operator',
      createdAt: nowSqlite(),
      isSync: 0,
      fotoUri: photo?.uri ?? null,
      mapX: 85 + Math.floor(Math.random() * 80),
      mapY: 75 + Math.floor(Math.random() * 65),
    };
    const id = await db.insertTanaman(created);
    const saved: Tanaman = { ...created, id };
    setTanamans((prev) => [...prev, saved]);
    if (autoIncrementSeq && draft.parentId == null) setSeqNumber((n) => n + 1);
    setDraftState(emptyDraft(draft.blockId, draft.petakId));
    return saved;
  }, [blocks, draft, jalurNumber, seqNumber, autoIncrementSeq, user]);

  const updateTanaman = useCallback<StoreState['updateTanaman']>(async (id, patch) => {
    await db.updateTanamanDraft(id, patch);
    setTanamans((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  }, []);

  const removeTanaman = useCallback(async (id: number) => {
    await db.deleteTanaman(id);
    setTanamans((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const removeTanamans = useCallback(async (ids: number[]) => {
    for (const id of ids) await db.deleteTanaman(id);
    setTanamans((prev) => prev.filter((t) => !ids.includes(t.id)));
  }, []);

  const syncNow = useCallback(async () => {
    const unsynced = tanamans.filter((t) => t.isSync === 0);
    if (unsynced.length === 0) return { count: 0, mode: isApiConfigured ? ('api' as const) : ('demo' as const) };
    const started = Date.now();
    let acceptedIds = unsynced.map((t) => t.id);
    let mode: 'api' | 'demo' = 'demo';
    if (isApiConfigured) {
      acceptedIds = await uploadTanamanBatch(unsynced);
      mode = 'api';
    }
    await db.setSyncFlag(acceptedIds, 1);
    const history: SyncHistory = {
      id: `sync-${Date.now()}`,
      timestamp: nowSqlite(),
      syncedCount: acceptedIds.length,
      totalCount: unsynced.length,
      duration: `${((Date.now() - started) / 1000).toFixed(1)} detik`,
      uploadedFiles: unsynced.filter((t) => t.fotoUri).length,
      status: mode === 'api' ? 'Sukses' : 'Sukses (demo lokal)',
      sampleIds: acceptedIds,
    };
    await db.addSyncHistory(history);
    setTanamans((prev) =>
      prev.map((t) => (acceptedIds.includes(t.id) ? { ...t, isSync: 1 as const } : t)),
    );
    setSyncHistory((prev) => [history, ...prev]);
    return { count: acceptedIds.length, mode };
  }, [tanamans]);

  const restoreHistory = useCallback(
    async (historyId: string) => {
      const entry = syncHistory.find((h) => h.id === historyId);
      if (!entry) return 0;
      await db.setSyncFlag(entry.sampleIds, 0);
      setTanamans((prev) =>
        prev.map((t) => (entry.sampleIds.includes(t.id) ? { ...t, isSync: 0 as const } : t)),
      );
      return entry.sampleIds.length;
    },
    [syncHistory],
  );

  const updateCameraSettings = useCallback(
    async (patch: Partial<CameraSettings>) => {
      const next = { ...cameraSettings, ...patch };
      setCameraSettings(next);
      await db.saveCameraSettings(next);
    },
    [cameraSettings],
  );

  const value = useMemo<StoreState>(
    () => ({
      ready,
      loadError,
      user,
      tahapans,
      blocks,
      petaks,
      jenisTanamans,
      namaTanamans,
      kondisiTanamans,
      keteranganTanamans,
      tanamans,
      syncHistory,
      cameraSettings,
      isOnline,
      setOnline,
      unsyncedCount: tanamans.filter((t) => t.isSync === 0).length,
      draft,
      setDraft,
      resetDraft,
      jalurNumber,
      setJalurNumber,
      seqNumber,
      setSeqNumber,
      autoIncrementSeq,
      setAutoIncrementSeq,
      refresh,
      signIn,
      signOut,
      saveDraftTanaman,
      updateTanaman,
      removeTanaman,
      removeTanamans,
      syncNow,
      restoreHistory,
      updateCameraSettings,
      getBlock: (id) => blocks.find((b) => b.id === id) ?? blocks[0],
      getPetak: (id) => petaks.find((p) => p.id === id) ?? petaks[0],
      getTahapan: (id) => tahapans.find((t) => t.id === id) ?? tahapans[0],
      getNamaTanaman: (id) => namaTanamans.find((n) => n.id === id) ?? namaTanamans[0],
      getJenisTanaman: (id) => jenisTanamans.find((j) => j.id === id) ?? jenisTanamans[0],
      getKondisi: (id) => kondisiTanamans.find((k) => k.id === id) ?? kondisiTanamans[0],
      getKeterangan: (id) =>
        keteranganTanamans.find((k) => k.id === id) ?? keteranganTanamans[0],
    }),
    [
      ready, loadError, user, tahapans, blocks, petaks, jenisTanamans, namaTanamans,
      kondisiTanamans, keteranganTanamans, tanamans, syncHistory, cameraSettings,
      isOnline, draft, setDraft, resetDraft, jalurNumber, seqNumber, autoIncrementSeq,
      refresh, signIn, signOut, saveDraftTanaman, updateTanaman, removeTanaman,
      removeTanamans, syncNow, restoreHistory, updateCameraSettings,
    ],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreState {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore harus dipakai di dalam StoreProvider');
  return ctx;
}
