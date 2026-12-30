import React, { useState } from 'react';
import { Alert, FlatList, Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { TanamanCard } from '../component/cards';
import { AppHeader, EmptyState, PrimaryButton, SegmentedTabs } from '../component/ui';
import { formatWIB } from '../helper/format';
import { isApiConfigured } from '../lib/api';
import { useStore } from '../lib/store';
import { colors } from '../lib/theme';
import type { ScreenProps } from '../navigation/types';

export function SyncDataScreen({ navigation, params }: ScreenProps) {
  const store = useStore();
  const [tab, setTab] = useState<'unsynced' | 'history'>(params.syncTab ?? 'unsynced');
  const [multiSelect, setMultiSelect] = useState(false);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [syncing, setSyncing] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [editTinggi, setEditTinggi] = useState('');
  const [editCatatan, setEditCatatan] = useState('');

  const unsynced = store.tanamans.filter((t) => t.isSync === 0);
  const editing = store.tanamans.find((t) => t.id === editId) ?? null;

  const toggleSelect = (id: number) =>
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const runSync = async () => {
    if (!store.isOnline) {
      Alert.alert('Gagal Sync', 'Perangkat sedang dalam Mode Offline.');
      return;
    }
    if (unsynced.length === 0) return;
    setSyncing(true);
    try {
      const result = await store.syncNow();
      Alert.alert(
        'Sinkronisasi Selesai',
        result.mode === 'api'
          ? `${result.count} data berhasil diunggah ke server.`
          : `${result.count} data ditandai tersinkron (mode demo lokal — isi EXPO_PUBLIC_API_BASE_URL untuk unggah sebenarnya).`,
      );
    } catch (e) {
      Alert.alert('Sync Gagal', e instanceof Error ? e.message : 'Terjadi kesalahan.');
    } finally {
      setSyncing(false);
    }
  };

  return (
    <View style={styles.root}>
      <AppHeader
        title="Manajemen Sinkronisasi"
        subtitle={isApiConfigured ? 'SQLite → Server API + Blob' : 'SQLite → Demo Lokal (API belum dikonfigurasi)'}
        onBack={() => navigation.reset('Profile')}
        right={
          tab === 'unsynced' && unsynced.length > 0 ? (
            <Pressable
              style={styles.pilihBtn}
              onPress={() => {
                setMultiSelect((v) => !v);
                setSelectedIds([]);
              }}
            >
              <Text style={styles.pilihText}>{multiSelect ? 'Selesai' : 'Pilih'}</Text>
            </Pressable>
          ) : undefined
        }
      />
      <View style={styles.toggleWrap}>
        <SegmentedTabs
          value={tab}
          onChange={setTab}
          options={[
            { key: 'unsynced', label: `Belum Sync (${unsynced.length})` },
            { key: 'history', label: `Riwayat Backup (${store.syncHistory.length})` },
          ]}
        />
      </View>

      {tab === 'unsynced' ? (
        <>
          <FlatList
            data={unsynced}
            keyExtractor={(t) => String(t.id)}
            contentContainerStyle={styles.list}
            ListHeaderComponent={
              multiSelect && unsynced.length > 0 ? (
                <View style={styles.multiBar}>
                  <Pressable onPress={() => setSelectedIds(unsynced.map((t) => t.id))}>
                    <Text style={styles.multiLink}>Pilih Semua ({unsynced.length})</Text>
                  </Pressable>
                  {selectedIds.length > 0 && (
                    <Pressable
                      onPress={() =>
                        Alert.alert('Hapus Draft', `Hapus ${selectedIds.length} draft dari SQLite?`, [
                          { text: 'Batal', style: 'cancel' },
                          {
                            text: 'Hapus',
                            style: 'destructive',
                            onPress: async () => {
                              await store.removeTanamans(selectedIds);
                              setSelectedIds([]);
                              setMultiSelect(false);
                            },
                          },
                        ])
                      }
                    >
                      <Text style={[styles.multiLink, { color: colors.red600 }]}>
                        Hapus ({selectedIds.length})
                      </Text>
                    </Pressable>
                  )}
                </View>
              ) : undefined
            }
            ListEmptyComponent={
              <EmptyState
                icon="✅"
                title="Semua Data Tersinkronisasi"
                subtitle="Tidak ada draft lokal (isSync=0) yang menunggu unggah."
              />
            }
            renderItem={({ item }) => (
              <TanamanCard
                tanaman={item}
                checkbox={multiSelect}
                selected={selectedIds.includes(item.id)}
                onPress={() => {
                  if (multiSelect) toggleSelect(item.id);
                  else {
                    setEditId(item.id);
                    setEditTinggi(String(item.tinggiTanaman));
                    setEditCatatan(item.catatanTambahan);
                  }
                }}
              />
            )}
          />
          <View style={styles.footer}>
            <PrimaryButton
              label={`☁️ Sync Sekarang (${unsynced.length} Data)`}
              onPress={runSync}
              loading={syncing}
              disabled={unsynced.length === 0}
            />
          </View>
        </>
      ) : (
        <FlatList
          data={store.syncHistory}
          keyExtractor={(h) => h.id}
          contentContainerStyle={styles.list}
          ListEmptyComponent={<EmptyState icon="🗂️" title="Belum ada riwayat sinkronisasi." />}
          renderItem={({ item }) => (
            <View style={styles.historyCard}>
              <View style={styles.historyHead}>
                <Text style={styles.historyTime}>{formatWIB(item.timestamp)}</Text>
                <View style={styles.statusChip}>
                  <Text style={styles.statusText}>{item.status}</Text>
                </View>
              </View>
              <View style={styles.historyStats}>
                <View style={styles.stat}>
                  <Text style={styles.statValue}>{item.syncedCount}/{item.totalCount}</Text>
                  <Text style={styles.statLabel}>Tersinkron</Text>
                </View>
                <View style={styles.stat}>
                  <Text style={styles.statValue}>{item.uploadedFiles} Foto</Text>
                  <Text style={styles.statLabel}>Blob Storage</Text>
                </View>
                <View style={styles.stat}>
                  <Text style={styles.statValue}>{item.duration}</Text>
                  <Text style={styles.statLabel}>Durasi</Text>
                </View>
              </View>
              <Pressable
                style={styles.restoreBtn}
                onPress={async () => {
                  const count = await store.restoreHistory(item.id);
                  Alert.alert('Restore Draft', `${count} data dikembalikan ke draft (isSync=0).`);
                  setTab('unsynced');
                }}
              >
                <Text style={styles.restoreText}>Restore ke Draft (isSync=0)</Text>
              </Pressable>
            </View>
          )}
        />
      )}

      {/* Edit draft */}
      <Modal visible={editing != null} transparent animationType="slide" onRequestClose={() => setEditId(null)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>EditTanaman (Draft SQLite)</Text>
            {!!editing && <Text style={styles.barcodeChip}>{editing.barcode}</Text>}
            <Text style={styles.label}>TINGGI TANAMAN (CM)</Text>
            <TextInput value={editTinggi} onChangeText={setEditTinggi} keyboardType="numeric" style={styles.input} />
            <Text style={styles.label}>CATATAN</Text>
            <TextInput
              value={editCatatan}
              onChangeText={setEditCatatan}
              multiline
              style={[styles.input, { minHeight: 64, textAlignVertical: 'top' }]}
            />
            <PrimaryButton
              label="Simpan Perubahan SQLite"
              onPress={async () => {
                if (!editing) return;
                await store.updateTanaman(editing.id, {
                  tinggiTanaman: Number(editTinggi) || editing.tinggiTanaman,
                  kondisiTanamanId: editing.kondisiTanamanId,
                  catatanTambahan: editCatatan,
                });
                setEditId(null);
              }}
            />
            <Pressable onPress={() => setEditId(null)} style={{ alignItems: 'center', padding: 6 }}>
              <Text style={{ color: colors.slate500, fontWeight: '700', fontSize: 12 }}>Batal</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.slate50 },
  toggleWrap: { backgroundColor: colors.forest700, paddingHorizontal: 16, paddingBottom: 14 },
  pilihBtn: { backgroundColor: 'rgba(255,255,255,0.16)', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 7 },
  pilihText: { color: colors.white, fontSize: 11, fontWeight: '800' },
  list: { padding: 16, gap: 10, paddingBottom: 24 },
  multiBar: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: colors.slate100, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 10,
  },
  multiLink: { fontSize: 11, fontWeight: '800', color: colors.forest700 },
  footer: { padding: 16, backgroundColor: colors.white, borderTopWidth: 1, borderTopColor: colors.slate200 },
  historyCard: {
    backgroundColor: colors.white, borderRadius: 18, borderWidth: 1,
    borderColor: colors.slate200, padding: 14, gap: 12,
  },
  historyHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  historyTime: { fontSize: 12, fontWeight: '800', color: colors.slate900 },
  statusChip: { backgroundColor: '#DCFCE7', borderRadius: 999, paddingHorizontal: 9, paddingVertical: 3 },
  statusText: { fontSize: 10, fontWeight: '800', color: colors.forest700 },
  historyStats: {
    flexDirection: 'row', backgroundColor: colors.slate50, borderRadius: 14, paddingVertical: 10,
  },
  stat: { flex: 1, alignItems: 'center', gap: 2 },
  statValue: { fontSize: 13, fontWeight: '900', color: colors.slate800 },
  statLabel: { fontSize: 9, color: colors.slate400 },
  restoreBtn: {
    backgroundColor: '#FFFBEB', borderWidth: 1, borderColor: '#FDE68A',
    borderRadius: 14, paddingVertical: 10, alignItems: 'center',
  },
  restoreText: { fontSize: 11, fontWeight: '800', color: colors.amber800 },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(15,23,42,0.6)', justifyContent: 'flex-end', padding: 14 },
  modalCard: { backgroundColor: colors.white, borderRadius: 24, padding: 20, gap: 10 },
  modalTitle: { fontSize: 14, fontWeight: '900', color: colors.slate900 },
  barcodeChip: {
    fontSize: 11, color: colors.slate600, backgroundColor: colors.slate100,
    borderRadius: 10, paddingHorizontal: 10, paddingVertical: 7, overflow: 'hidden',
  },
  label: { fontSize: 10, fontWeight: '900', letterSpacing: 0.6, color: colors.slate500 },
  input: {
    backgroundColor: colors.slate50, borderWidth: 1, borderColor: colors.slate200,
    borderRadius: 14, paddingHorizontal: 12, paddingVertical: 10, fontSize: 13, color: colors.slate900,
  },
});
