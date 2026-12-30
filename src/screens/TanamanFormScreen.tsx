import React, { useState } from 'react';
import {
  Alert,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';

import { barcodeSegments, generateBarcode } from '../helper/barcode';
import { AppHeader, Badge, PrimaryButton } from '../component/ui';
import { useStore } from '../lib/store';
import { colors } from '../lib/theme';
import type { ScreenProps } from '../navigation/types';

export function TanamanFormScreen({ navigation, params }: ScreenProps) {
  const store = useStore();
  const { draft } = store;
  const block = store.getBlock(draft.blockId || params.blockId || 1);
  const petak = store.getPetak(draft.petakId || params.petakId || 101);
  const [jalurOpen, setJalurOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const barcode =
    draft.manualBarcode ||
    generateBarcode(block.initial, block.id, petak.id, store.jalurNumber, store.seqNumber);
  const segments = barcodeSegments(
    block.initial, block.id, petak.id, store.jalurNumber, store.seqNumber,
  );
  const namaOptions = store.namaTanamans.filter((n) => n.jenisTanamanId === draft.jenisTanamanId);

  const save = async () => {
    if (!draft.photo) {
      Alert.alert(
        'Foto Geo-Tag Belum Ada',
        'Ambil foto geo-tag dulu supaya koordinat dan arah kompas tercatat. Tetap simpan tanpa foto?',
        [
          { text: 'Ambil Foto', onPress: () => navigation.navigate('CameraPicture') },
          { text: 'Simpan Saja', onPress: () => void doSave() },
          { text: 'Batal', style: 'cancel' },
        ],
      );
      return;
    }
    await doSave();
  };

  const doSave = async () => {
    setSaving(true);
    try {
      const saved = await store.saveDraftTanaman();
      Alert.alert('Tersimpan ke SQLite', `isSync = 0 • ${saved.barcode}`);
      navigation.replace('ListData', { blockId: block.id, petakId: petak.id });
    } catch (e) {
      Alert.alert('Gagal Menyimpan', e instanceof Error ? e.message : 'Terjadi kesalahan.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.root}>
      <AppHeader
        title="Form Geo-Tagging Tanaman"
        subtitle={petak.name}
        onBack={navigation.goBack}
        right={
          draft.parentId != null ? (
            <Badge label="Child Monitoring" bg="rgba(168,85,247,0.35)" fg={colors.white} />
          ) : undefined
        }
      />

      <ScrollView contentContainerStyle={styles.content}>
        {/* Barcode 5 segmen */}
        <View style={styles.card}>
          <View style={styles.cardHead}>
            <Text style={styles.cardTitle}>Barcode 5-Segmen</Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Pressable style={styles.smallBtn} onPress={() => setJalurOpen(true)}>
                <Text style={styles.smallBtnText}>Atur Jalur</Text>
              </Pressable>
              <Pressable
                style={[styles.smallBtn, { backgroundColor: colors.forest700 }]}
                onPress={() => navigation.navigate('CameraBarcode')}
              >
                <Text style={[styles.smallBtnText, { color: colors.white }]}>▦ Scan QR</Text>
              </Pressable>
            </View>
          </View>
          <View style={styles.barcodeBox}>
            <Text style={styles.barcodeText}>{barcode}</Text>
          </View>
          <View style={styles.segmentRow}>
            {(
              [
                [segments.initial, 'Init'],
                [segments.block, 'Block'],
                [segments.petak, 'Petak'],
                [segments.jalur, 'Jalur'],
                [segments.urut, 'No.Urut'],
              ] as const
            ).map(([value, label], i) => (
              <View key={label} style={[styles.segment, i >= 3 && styles.segmentAccent]}>
                <Text style={[styles.segmentValue, i >= 3 && { color: colors.forest700 }]}>{value}</Text>
                <Text style={styles.segmentLabel}>{label}</Text>
              </View>
            ))}
          </View>
          <View style={styles.switchRow}>
            <Text style={styles.switchLabel}>Auto-increment Nomor Tanaman</Text>
            <Switch
              value={store.autoIncrementSeq}
              onValueChange={store.setAutoIncrementSeq}
              trackColor={{ true: colors.forest600 }}
            />
          </View>
        </View>

        {/* Foto geo-tag */}
        <View style={styles.card}>
          <View style={styles.cardHead}>
            <Text style={styles.cardTitle}>Foto Geo-Tag & Metadata</Text>
            <Pressable
              style={[styles.smallBtn, { backgroundColor: colors.tealBrand }]}
              onPress={() => navigation.navigate('CameraPicture')}
            >
              <Text style={[styles.smallBtnText, { color: colors.white }]}>📷 Ambil Foto Geo-Tag</Text>
            </Pressable>
          </View>
          {draft.photo ? (
            <View style={styles.photoRow}>
              <Image source={{ uri: draft.photo.uri }} style={styles.photoThumb} resizeMode="cover" />
              <View style={{ gap: 3, flex: 1 }}>
                <Text style={styles.photoOk}>✓ Watermark kompas + koordinat terbakar di foto</Text>
                <Text style={styles.photoMeta}>Lat: {draft.photo.latitude.toFixed(5)}</Text>
                <Text style={styles.photoMeta}>Lng: {draft.photo.longitude.toFixed(5)}</Text>
                <Text style={styles.photoMeta}>
                  Heading: {Math.round(draft.photo.heading)}°
                  {draft.photo.headingSource === 'true' ? ' (True North)' : ' (Magnetik)'}
                </Text>
                {draft.photo.accuracy != null && (
                  <Text style={styles.photoMeta}>Akurasi GPS: ±{draft.photo.accuracy.toFixed(1)} m</Text>
                )}
              </View>
            </View>
          ) : (
            <Pressable style={styles.photoEmpty} onPress={() => navigation.navigate('CameraPicture')}>
              <Text style={styles.photoEmptyText}>
                Ketuk “Ambil Foto Geo-Tag” untuk memotret dengan watermark kompas & koordinat GPS.
              </Text>
            </Pressable>
          )}
        </View>

        {/* Field form */}
        <View style={styles.card}>
          <Text style={styles.label}>JENIS TANAMAN</Text>
          <View style={styles.chipRow}>
            {store.jenisTanamans.map((j) => (
              <Pressable
                key={j.id}
                onPress={() => {
                  const first = store.namaTanamans.find((n) => n.jenisTanamanId === j.id);
                  store.setDraft({
                    jenisTanamanId: j.id,
                    namaTanamanId: first?.id ?? draft.namaTanamanId,
                  });
                }}
                style={[styles.chip, draft.jenisTanamanId === j.id && styles.chipActive]}
              >
                <Text style={[styles.chipText, draft.jenisTanamanId === j.id && styles.chipTextActive]}>
                  {j.name}
                </Text>
              </Pressable>
            ))}
          </View>

          <Text style={styles.label}>NAMA TANAMAN</Text>
          <View style={styles.chipRow}>
            {namaOptions.map((n) => (
              <Pressable
                key={n.id}
                onPress={() => store.setDraft({ namaTanamanId: n.id })}
                style={[styles.chip, draft.namaTanamanId === n.id && styles.chipActive]}
              >
                <Text style={[styles.chipText, draft.namaTanamanId === n.id && styles.chipTextActive]}>
                  {n.name}
                </Text>
              </Pressable>
            ))}
          </View>

          <Text style={styles.label}>TINGGI TANAMAN (CM)</Text>
          <TextInput
            value={draft.tinggiTanaman}
            onChangeText={(v) => store.setDraft({ tinggiTanaman: v.replace(/[^0-9]/g, '') })}
            keyboardType="numeric"
            style={styles.input}
          />

          <Text style={styles.label}>KONDISI TANAMAN</Text>
          <View style={styles.chipRow}>
            {store.kondisiTanamans.map((k) => (
              <Pressable
                key={k.id}
                onPress={() => store.setDraft({ kondisiTanamanId: k.id })}
                style={[
                  styles.statusChip,
                  { backgroundColor: k.color, opacity: draft.kondisiTanamanId === k.id ? 1 : 0.55 },
                  draft.kondisiTanamanId === k.id && styles.statusChipActive,
                ]}
              >
                <Text style={[styles.statusChipText, { color: k.textColor }]}>{k.name}</Text>
              </Pressable>
            ))}
          </View>

          <Text style={styles.label}>KETERANGAN</Text>
          <View style={styles.chipRow}>
            {store.keteranganTanamans.map((k) => (
              <Pressable
                key={k.id}
                onPress={() => store.setDraft({ keteranganTanamanId: k.id })}
                style={[
                  styles.statusChip,
                  { backgroundColor: k.color, opacity: draft.keteranganTanamanId === k.id ? 1 : 0.55 },
                  draft.keteranganTanamanId === k.id && styles.statusChipActive,
                ]}
              >
                <Text style={[styles.statusChipText, { color: k.textColor }]}>{k.name}</Text>
              </Pressable>
            ))}
          </View>

          <Text style={styles.label}>CATATAN TAMBAHAN</Text>
          <TextInput
            value={draft.catatanTambahan}
            onChangeText={(v) => store.setDraft({ catatanTambahan: v })}
            placeholder="Opsional: kondisi tanah, hama, gulma…"
            placeholderTextColor={colors.slate400}
            multiline
            style={[styles.input, { minHeight: 64, textAlignVertical: 'top' }]}
          />
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <PrimaryButton label="Simpan ke SQLite (isSync = 0)" onPress={save} loading={saving} />
      </View>

      {/* Modal jalur */}
      <Modal visible={jalurOpen} transparent animationType="slide" onRequestClose={() => setJalurOpen(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Atur Nomor Jalur (4 Digit)</Text>
            <View style={styles.stepperRow}>
              <Pressable
                style={styles.stepBtn}
                onPress={() => store.setJalurNumber(Math.max(1, store.jalurNumber - 1))}
              >
                <Text style={styles.stepText}>−</Text>
              </Pressable>
              <View style={styles.stepValue}>
                <Text style={styles.stepValueText}>{String(store.jalurNumber).padStart(4, '0')}</Text>
              </View>
              <Pressable
                style={styles.stepBtn}
                onPress={() => store.setJalurNumber(Math.min(9999, store.jalurNumber + 1))}
              >
                <Text style={styles.stepText}>+</Text>
              </Pressable>
            </View>
            <PrimaryButton label="Simpan Nomor Jalur" onPress={() => setJalurOpen(false)} />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.slate50 },
  content: { padding: 16, gap: 14, paddingBottom: 24 },
  card: {
    backgroundColor: colors.white, borderRadius: 18, borderWidth: 1,
    borderColor: colors.slate200, padding: 14, gap: 10,
  },
  cardHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  cardTitle: { fontSize: 12, fontWeight: '800', color: colors.slate700, flex: 1 },
  smallBtn: { backgroundColor: colors.slate100, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 7 },
  smallBtnText: { fontSize: 10, fontWeight: '800', color: colors.slate700 },
  barcodeBox: { backgroundColor: colors.slate900, borderRadius: 14, paddingVertical: 12, alignItems: 'center' },
  barcodeText: { color: '#6EE7B7', fontSize: 16, fontWeight: '900', letterSpacing: 2 },
  segmentRow: { flexDirection: 'row', gap: 5 },
  segment: { flex: 1, backgroundColor: colors.slate100, borderRadius: 8, paddingVertical: 6, alignItems: 'center' },
  segmentAccent: { backgroundColor: colors.forest50 },
  segmentValue: { fontSize: 11, fontWeight: '900', color: colors.slate800 },
  segmentLabel: { fontSize: 8, color: colors.slate400 },
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  switchLabel: { fontSize: 11, color: colors.slate600, fontWeight: '600' },
  photoRow: {
    flexDirection: 'row', gap: 12, backgroundColor: colors.slate50,
    borderWidth: 1, borderColor: colors.slate200, borderRadius: 14, padding: 10,
  },
  photoThumb: { width: 64, height: 84, borderRadius: 10, backgroundColor: colors.slate100 },
  photoOk: { fontSize: 11, fontWeight: '800', color: colors.forest700 },
  photoMeta: { fontSize: 11, color: colors.slate600, fontVariant: ['tabular-nums'] },
  photoEmpty: {
    borderWidth: 2, borderStyle: 'dashed', borderColor: colors.slate200,
    borderRadius: 14, paddingVertical: 20, paddingHorizontal: 16, alignItems: 'center',
  },
  photoEmptyText: { fontSize: 11, color: colors.slate400, textAlign: 'center' },
  label: { fontSize: 10, fontWeight: '900', letterSpacing: 0.6, color: colors.slate500, marginTop: 4 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    borderRadius: 999, paddingHorizontal: 13, paddingVertical: 8,
    backgroundColor: colors.slate100, borderWidth: 1, borderColor: colors.slate200,
  },
  chipActive: { backgroundColor: colors.forest700, borderColor: colors.forest700 },
  chipText: { fontSize: 11, fontWeight: '800', color: colors.slate700 },
  chipTextActive: { color: colors.white },
  statusChip: { flex: 1, borderRadius: 14, paddingVertical: 10, alignItems: 'center', borderWidth: 1, borderColor: 'transparent' },
  statusChipActive: { borderColor: colors.forest700 },
  statusChipText: { fontSize: 11, fontWeight: '800' },
  input: {
    backgroundColor: colors.slate50, borderWidth: 1, borderColor: colors.slate200,
    borderRadius: 14, paddingHorizontal: 12, paddingVertical: 10, fontSize: 13,
    fontWeight: '700', color: colors.slate900,
  },
  footer: {
    padding: 16, backgroundColor: colors.white,
    borderTopWidth: 1, borderTopColor: colors.slate200,
  },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(15,23,42,0.6)', justifyContent: 'flex-end', padding: 14 },
  modalCard: { backgroundColor: colors.white, borderRadius: 24, padding: 20, gap: 16 },
  modalTitle: { fontSize: 14, fontWeight: '900', color: colors.slate900 },
  stepperRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 16 },
  stepBtn: {
    width: 50, height: 50, borderRadius: 16, backgroundColor: colors.slate100,
    alignItems: 'center', justifyContent: 'center',
  },
  stepText: { fontSize: 24, fontWeight: '800', color: colors.slate800 },
  stepValue: {
    backgroundColor: colors.forest50, borderWidth: 1, borderColor: '#A7F3D0',
    borderRadius: 16, paddingHorizontal: 22, paddingVertical: 12,
  },
  stepValueText: { fontSize: 26, fontWeight: '900', letterSpacing: 3, color: colors.forest700 },
});
