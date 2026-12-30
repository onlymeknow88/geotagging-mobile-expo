import * as Sharing from 'expo-sharing';
import React, { useMemo, useState } from 'react';
import { Alert, FlatList, StyleSheet, Text, TextInput, View } from 'react-native';

import { AppHeader, EmptyState, PrimaryButton, SyncBadge } from '../component/ui';
import { buildCsv } from '../helper/csv';
import { fileTimestamp, todayISO } from '../helper/format';
import { writeTextFile } from '../lib/photo';
import { useStore } from '../lib/store';
import { colors } from '../lib/theme';
import type { ScreenProps } from '../navigation/types';

export function ExportTanamanScreen({ navigation }: ScreenProps) {
  const store = useStore();
  const [startDate, setStartDate] = useState('2026-12-01');
  const [endDate, setEndDate] = useState(todayISO());
  const [busy, setBusy] = useState(false);

  const filtered = useMemo(
    () =>
      store.tanamans.filter((t) => {
        const d = t.createdAt.slice(0, 10);
        return d >= startDate && d <= endDate;
      }),
    [store.tanamans, startDate, endDate],
  );

  const exportCsv = async () => {
    if (filtered.length === 0) {
      Alert.alert('Export CSV', 'Tidak ada data pada rentang tanggal ini.');
      return;
    }
    setBusy(true);
    try {
      const header = [
        'id', 'barcode', 'nama_tanaman', 'petak', 'latitude', 'longitude',
        'gps_direction', 'tinggi_cm', 'kondisi', 'keterangan', 'isSync', 'created_at',
      ];
      const rows = filtered.map((t) => [
        t.id,
        t.barcode,
        store.getNamaTanaman(t.namaTanamanId).name,
        store.getPetak(t.petakId).name,
        t.latitude,
        t.longitude,
        Math.round(t.gpsDirection),
        t.tinggiTanaman,
        store.getKondisi(t.kondisiTanamanId).name,
        store.getKeterangan(t.keteranganTanamanId).name,
        t.isSync ? 'Synced' : 'Not Synced',
        t.createdAt,
      ]);
      const filename = `tanamans_export_${fileTimestamp()}.csv`;
      const uri = await writeTextFile(filename, buildCsv(header, rows));
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri, {
          mimeType: 'text/csv',
          dialogTitle: 'Ekspor CSV Tanaman',
          UTI: 'public.comma-separated-values-text',
        });
      } else {
        Alert.alert('Ekspor CSV Berhasil', `File tersimpan di dokumen aplikasi:\n${filename}`);
      }
    } catch (e) {
      Alert.alert('Export Gagal', e instanceof Error ? e.message : 'Terjadi kesalahan.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.root}>
      <AppHeader
        title="ExportTanaman (CSV)"
        subtitle="Ekspor Tabel SQLite"
        onBack={() => navigation.reset('Profile')}
      />
      <View style={styles.dateBar}>
        <View style={{ flex: 1 }}>
          <Text style={styles.label}>START DATE</Text>
          <TextInput
            value={startDate}
            onChangeText={setStartDate}
            placeholder="YYYY-MM-DD"
            placeholderTextColor={colors.slate400}
            style={styles.input}
          />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.label}>END DATE</Text>
          <TextInput
            value={endDate}
            onChangeText={setEndDate}
            placeholder="YYYY-MM-DD"
            placeholderTextColor={colors.slate400}
            style={styles.input}
          />
        </View>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(t) => String(t.id)}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <Text style={styles.previewTitle}>Preview Data ({filtered.length} baris)</Text>
        }
        ListEmptyComponent={<EmptyState icon="📄" title="Tidak ada data pada rentang ini." />}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <View style={styles.rowHead}>
              <Text style={styles.rowName}>{store.getNamaTanaman(item.namaTanamanId).name}</Text>
              <SyncBadge isSync={item.isSync} />
            </View>
            <Text style={styles.barcode}>{item.barcode}</Text>
            <View style={styles.rowFoot}>
              <Text style={styles.coord}>
                {item.latitude.toFixed(5)}, {item.longitude.toFixed(5)}
              </Text>
              <Text style={styles.heading}>🧭 Kompas: {Math.round(item.gpsDirection)}°</Text>
            </View>
          </View>
        )}
      />

      <View style={styles.footer}>
        <PrimaryButton
          label={`📥 Export ke CSV (;) — ${filtered.length} Data`}
          onPress={exportCsv}
          loading={busy}
          disabled={filtered.length === 0}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.slate50 },
  dateBar: {
    flexDirection: 'row', gap: 12, padding: 16,
    backgroundColor: colors.white, borderBottomWidth: 1, borderBottomColor: colors.slate200,
  },
  label: { fontSize: 10, fontWeight: '900', letterSpacing: 0.6, color: colors.slate500, marginBottom: 6 },
  input: {
    backgroundColor: colors.slate50, borderWidth: 1, borderColor: colors.slate200,
    borderRadius: 14, paddingHorizontal: 12, paddingVertical: 10,
    fontSize: 13, fontWeight: '700', color: colors.slate900,
  },
  list: { padding: 16, gap: 10, paddingBottom: 24 },
  previewTitle: { fontSize: 11, fontWeight: '800', color: colors.slate500, marginBottom: 2 },
  row: {
    backgroundColor: colors.white, borderRadius: 18, borderWidth: 1,
    borderColor: colors.slate200, padding: 14, gap: 3,
  },
  rowHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  rowName: { fontSize: 13, fontWeight: '800', color: colors.slate900 },
  barcode: { fontSize: 10, color: colors.slate500 },
  rowFoot: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 5 },
  coord: { fontSize: 11, color: colors.slate600, fontVariant: ['tabular-nums'] },
  heading: { fontSize: 11, fontWeight: '800', color: colors.tealBrand },
  footer: { padding: 16, backgroundColor: colors.white, borderTopWidth: 1, borderTopColor: colors.slate200 },
});
