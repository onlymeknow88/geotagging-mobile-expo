import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';

import { PrimaryButton } from '../component/ui';
import { isApiConfigured, pullMasterData } from '../lib/api';
import { useStore } from '../lib/store';
import { colors } from '../lib/theme';
import type { ScreenProps } from '../navigation/types';

export function SyncLoadingScreen({ navigation }: ScreenProps) {
  const store = useStore();
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(true);

  const datasets = [
    { name: 'jenis_tanamans', local: store.jenisTanamans.length },
    { name: 'nama_tanamans', local: store.namaTanamans.length },
    { name: 'blocks', local: store.blocks.length },
    { name: 'petaks', local: store.petaks.length },
    { name: 'tahapans', local: store.tahapans.length },
    { name: 'kondisi_tanamans', local: store.kondisiTanamans.length },
    { name: 'keterangan_tanamans', local: store.keteranganTanamans.length },
    { name: 'users', local: store.user ? 1 : 0 },
    { name: 'tanamans', local: store.tanamans.length },
  ];

  const reSync = async () => {
    if (!store.isOnline) {
      Alert.alert('ReSync', 'Tidak dapat ReSync saat Mode Offline.');
      return;
    }
    setBusy(true);
    setDone(false);
    try {
      if (isApiConfigured) {
        await pullMasterData();
      }
      await store.refresh();
      setDone(true);
      Alert.alert(
        'Sinkronisasi Master',
        isApiConfigured
          ? '9 dataset master berhasil diperbarui dari server.'
          : 'Mode demo lokal: data master dibaca dari SQLite (API belum dikonfigurasi).',
      );
    } catch (e) {
      Alert.alert('ReSync Gagal', e instanceof Error ? e.message : 'Terjadi kesalahan.');
      setDone(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <Text style={styles.title}>Sinkronisasi Master Data</Text>
        <Text style={styles.subtitle}>
          {isApiConfigured ? 'Server API → SQLite Lokal (9 Dataset)' : 'SQLite Lokal (9 Dataset) — API belum dikonfigurasi'}
        </Text>
        <View style={styles.progressTrack}>
          <View style={[styles.progressBar, { width: done ? '100%' : '45%' }]} />
        </View>
        <View style={styles.progressRow}>
          <Text style={styles.progressText}>{done ? 'Status: Sinkronisasi Selesai' : 'Status: Menyinkronkan…'}</Text>
          <Text style={styles.progressText}>9 / 9 Dataset</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {store.unsyncedCount > 0 && (
          <View style={styles.warnBox}>
            <Text style={styles.warnText}>
              <Text style={{ fontWeight: '900' }}>Proteksi Draft:</Text> {store.unsyncedCount} data
              lokal (isSync=0) dilindungi dari overwrite.
            </Text>
          </View>
        )}
        <View style={styles.table}>
          <View style={styles.tableHead}>
            <Text style={styles.tableHeadText}>TABEL DATASET</Text>
            <Text style={styles.tableHeadText}>SQLITE</Text>
          </View>
          {datasets.map((d) => (
            <View key={d.name} style={styles.tableRow}>
              <View style={styles.rowLeft}>
                <View style={styles.dot} />
                <Text style={styles.tableName}>{d.name}</Text>
              </View>
              <View style={styles.countChip}>
                <Text style={styles.countText}>{d.local} baris</Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>

      <View style={styles.actions}>
        <View style={{ flex: 1 }}>
          <PrimaryButton label="ReSync Data" color={colors.slate600} onPress={reSync} loading={busy} />
        </View>
        <View style={{ flex: 1 }}>
          <PrimaryButton label="Lanjut ke Aplikasi" onPress={() => navigation.reset('Home')} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.slate50 },
  header: { backgroundColor: colors.forest700, padding: 20 },
  title: { color: colors.white, fontSize: 16, fontWeight: '900' },
  subtitle: { color: '#A7F3D0', fontSize: 11, marginTop: 2 },
  progressTrack: {
    height: 8, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.2)',
    overflow: 'hidden', marginTop: 14,
  },
  progressBar: { height: '100%', borderRadius: 999, backgroundColor: '#6EE7B7' },
  progressRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 },
  progressText: { color: '#D1FAE5', fontSize: 10, fontWeight: '700' },
  content: { padding: 16, gap: 12 },
  warnBox: {
    backgroundColor: '#FFFBEB', borderWidth: 1, borderColor: '#FDE68A',
    borderRadius: 16, padding: 12,
  },
  warnText: { color: colors.amber800, fontSize: 11 },
  table: {
    backgroundColor: colors.white, borderRadius: 18, borderWidth: 1,
    borderColor: colors.slate200, overflow: 'hidden',
  },
  tableHead: {
    flexDirection: 'row', justifyContent: 'space-between',
    backgroundColor: colors.slate50, paddingHorizontal: 14, paddingVertical: 8,
  },
  tableHeadText: { fontSize: 9, fontWeight: '900', letterSpacing: 0.6, color: colors.slate500 },
  tableRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 14, paddingVertical: 10,
    borderTopWidth: 1, borderTopColor: colors.slate100,
  },
  rowLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.emerald500 },
  tableName: { fontSize: 12, color: colors.slate700, fontWeight: '600' },
  countChip: { backgroundColor: colors.forest50, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  countText: { fontSize: 11, fontWeight: '800', color: colors.forest700 },
  actions: {
    flexDirection: 'row', gap: 10, padding: 16,
    backgroundColor: colors.white, borderTopWidth: 1, borderTopColor: colors.slate200,
  },
});
