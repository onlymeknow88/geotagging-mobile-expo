import React, { useState } from 'react';
import {
  Alert,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { directionLabelLong } from '../helper/compass';
import { formatCoordinates } from '../helper/coordinate';
import { formatWIB } from '../helper/format';
import { Badge, PrimaryButton, SyncBadge } from '../component/ui';
import { useStore } from '../lib/store';
import { colors } from '../lib/theme';
import type { ScreenProps } from '../navigation/types';

export function DetailTanamanScreen({ navigation, params }: ScreenProps) {
  const store = useStore();
  const tanaman =
    store.tanamans.find((t) => t.id === params.tanamanId) ?? store.tanamans[0];
  const [menuOpen, setMenuOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editTinggi, setEditTinggi] = useState('');
  const [editCatatan, setEditCatatan] = useState('');

  if (!tanaman) {
    return (
      <View style={styles.root}>
        <Text style={{ padding: 24 }}>Data tanaman tidak ditemukan.</Text>
      </View>
    );
  }

  const nama = store.getNamaTanaman(tanaman.namaTanamanId);
  const jenis = store.getJenisTanaman(nama.jenisTanamanId);
  const kondisi = store.getKondisi(tanaman.kondisiTanamanId);
  const keterangan = store.getKeterangan(tanaman.keteranganTanamanId);
  const petak = store.getPetak(tanaman.petakId);
  const rootId = tanaman.parentId ?? tanaman.id;
  const history = store.tanamans.filter((t) => t.id === rootId || t.parentId === rootId);

  const rows: [string, string][] = [
    ['Barcode', tanaman.barcode],
    ['Petak', petak.name],
    ['Koordinat GPS', formatCoordinates(tanaman.latitude, tanaman.longitude, tanaman.gpsAccuracy, 'basic1')],
    ['Format DMS', formatCoordinates(tanaman.latitude, tanaman.longitude, null, 'dms1')],
    ['Arah Kompas', `${Math.round(tanaman.gpsDirection)}° ${directionLabelLong(tanaman.gpsDirection)}`],
    ['Pembuat Data', tanaman.createdBy],
  ];

  return (
    <View style={styles.root}>
      <View style={styles.photoWrap}>
        {tanaman.fotoUri ? (
          <Image source={{ uri: tanaman.fotoUri }} style={styles.photo} resizeMode="cover" />
        ) : (
          <View style={[styles.photo, styles.photoPlaceholder]}>
            <Text style={{ fontSize: 64 }}>🌱</Text>
            <Text style={styles.photoPlaceholderText}>
              Foto seed belum ada — foto asli muncul setelah jepret kamera geo-tag.
            </Text>
          </View>
        )}
        <View style={styles.photoTop}>
          <Pressable style={styles.iconBtn} onPress={navigation.goBack}>
            <Text style={styles.iconBtnText}>‹</Text>
          </Pressable>
          <Pressable style={styles.iconBtn} onPress={() => setMenuOpen(true)}>
            <Text style={[styles.iconBtnText, { fontSize: 18 }]}>⋮</Text>
          </Pressable>
        </View>
      </View>

      <ScrollView style={styles.sheet} contentContainerStyle={styles.sheetContent}>
        <View style={styles.sheetHead}>
          <View style={{ flex: 1 }}>
            <Text style={styles.eyebrow}>{jenis.name.toUpperCase()}</Text>
            <Text style={styles.title}>{nama.name}</Text>
            <Text style={styles.date}>{formatWIB(tanaman.createdAt)}</Text>
          </View>
          <SyncBadge isSync={tanaman.isSync} />
        </View>

        <View style={styles.badgeRow}>
          <Badge label={kondisi.name} bg={kondisi.color} fg={kondisi.textColor} />
          <Badge label={keterangan.name} bg={keterangan.color} fg={keterangan.textColor} />
          <Badge label={`${tanaman.tinggiTanaman} cm`} bg={colors.slate100} fg={colors.slate700} />
        </View>

        <View style={styles.infoCard}>
          {rows.map(([label, value]) => (
            <View key={label} style={styles.infoRow}>
              <Text style={styles.infoLabel}>{label}</Text>
              <Text style={styles.infoValue}>{value}</Text>
            </View>
          ))}
        </View>

        <Text style={styles.sectionTitle}>CATATAN TAMBAHAN</Text>
        <Text style={styles.notes}>{tanaman.catatanTambahan || '-'}</Text>

        <Text style={styles.sectionTitle}>RIWAYAT MONITORING ({history.length})</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
          {history.map((h) => (
            <Pressable
              key={h.id}
              onPress={() => navigation.replace('DetailTanaman', { tanamanId: h.id })}
              style={[styles.historyCard, h.id === tanaman.id && styles.historyCardActive]}
            >
              <Text style={styles.historyKind}>{h.parentId ? 'Monitoring' : 'Tanam Awal'}</Text>
              <Text style={styles.historyDate}>{h.createdAt.slice(0, 10)}</Text>
              <Text style={styles.historyHeight}>{h.tinggiTanaman} cm</Text>
              <Text style={styles.historyHeading}>🧭 {Math.round(h.gpsDirection)}°</Text>
            </Pressable>
          ))}
        </ScrollView>
      </ScrollView>

      {/* Menu aksi */}
      <Modal visible={menuOpen} transparent animationType="fade" onRequestClose={() => setMenuOpen(false)}>
        <Pressable style={styles.modalBackdrop} onPress={() => setMenuOpen(false)}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Aksi Tanaman</Text>
            <Pressable
              style={styles.menuRow}
              onPress={() => {
                setMenuOpen(false);
                setEditTinggi(String(tanaman.tinggiTanaman));
                setEditCatatan(tanaman.catatanTambahan);
                setEditOpen(true);
              }}
            >
              <Text style={styles.menuRowText}>✏️ Edit Draft Tanaman</Text>
            </Pressable>
            <Pressable
              style={[styles.menuRow, { backgroundColor: colors.red50 }]}
              onPress={() => {
                setMenuOpen(false);
                Alert.alert('Hapus Tanaman', 'Hapus data ini dari SQLite lokal?', [
                  { text: 'Batal', style: 'cancel' },
                  {
                    text: 'Hapus',
                    style: 'destructive',
                    onPress: async () => {
                      await store.removeTanaman(tanaman.id);
                      navigation.goBack();
                    },
                  },
                ]);
              }}
            >
              <Text style={[styles.menuRowText, { color: '#B91C1C' }]}>🗑️ Hapus Tanaman</Text>
            </Pressable>
          </View>
        </Pressable>
      </Modal>

      {/* Edit draft */}
      <Modal visible={editOpen} transparent animationType="slide" onRequestClose={() => setEditOpen(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>EditTanaman (Draft SQLite)</Text>
            <Text style={styles.barcodeChip}>{tanaman.barcode}</Text>
            <Text style={styles.label}>TINGGI TANAMAN (CM)</Text>
            <TextInput
              value={editTinggi}
              onChangeText={setEditTinggi}
              keyboardType="numeric"
              style={styles.input}
            />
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
                await store.updateTanaman(tanaman.id, {
                  tinggiTanaman: Number(editTinggi) || tanaman.tinggiTanaman,
                  kondisiTanamanId: tanaman.kondisiTanamanId,
                  catatanTambahan: editCatatan,
                });
                setEditOpen(false);
              }}
            />
            <Pressable onPress={() => setEditOpen(false)} style={{ alignItems: 'center', padding: 6 }}>
              <Text style={{ color: colors.slate500, fontWeight: '700', fontSize: 12 }}>Batal</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.slate900 },
  photoWrap: { height: 260 },
  photo: { width: '100%', height: '100%' },
  photoPlaceholder: {
    backgroundColor: '#14532D', alignItems: 'center', justifyContent: 'center', gap: 8, padding: 24,
  },
  photoPlaceholderText: { color: '#A7F3D0', fontSize: 11, textAlign: 'center' },
  photoTop: {
    position: 'absolute', top: 12, left: 12, right: 12,
    flexDirection: 'row', justifyContent: 'space-between',
  },
  iconBtn: {
    width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  iconBtnText: { color: colors.white, fontSize: 24, fontWeight: '700', marginTop: -3 },
  sheet: {
    flex: 1, backgroundColor: colors.white, borderTopLeftRadius: 28, borderTopRightRadius: 28,
    marginTop: -20,
  },
  sheetContent: { padding: 20, gap: 14, paddingBottom: 32 },
  sheetHead: { flexDirection: 'row', justifyContent: 'space-between', gap: 10 },
  eyebrow: { fontSize: 10, fontWeight: '900', letterSpacing: 0.6, color: colors.tealBrand },
  title: { fontSize: 19, fontWeight: '900', color: colors.slate900 },
  date: { fontSize: 11, color: colors.slate500, marginTop: 2 },
  badgeRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  infoCard: {
    backgroundColor: colors.slate50, borderRadius: 18, borderWidth: 1,
    borderColor: colors.slate200, padding: 14, gap: 9,
  },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  infoLabel: { fontSize: 12, color: colors.slate500 },
  infoValue: { fontSize: 12, fontWeight: '700', color: colors.slate900, flexShrink: 1, textAlign: 'right' },
  sectionTitle: { fontSize: 10, fontWeight: '900', letterSpacing: 0.6, color: colors.slate500 },
  notes: {
    fontSize: 12, color: colors.slate700, backgroundColor: colors.slate50,
    borderRadius: 14, borderWidth: 1, borderColor: colors.slate100, padding: 12,
  },
  historyCard: {
    width: 132, backgroundColor: colors.slate50, borderRadius: 14,
    borderWidth: 1, borderColor: colors.slate200, padding: 12, gap: 2,
  },
  historyCardActive: { borderColor: colors.forest600, backgroundColor: '#F0FDF4' },
  historyKind: { fontSize: 11, fontWeight: '800', color: colors.slate800 },
  historyDate: { fontSize: 10, color: colors.slate500 },
  historyHeight: { fontSize: 14, fontWeight: '900', color: colors.forest700, marginTop: 4 },
  historyHeading: { fontSize: 10, color: colors.slate500 },
  modalBackdrop: {
    flex: 1, backgroundColor: 'rgba(15,23,42,0.6)', justifyContent: 'flex-end', padding: 14,
  },
  modalCard: { backgroundColor: colors.white, borderRadius: 24, padding: 18, gap: 10 },
  modalTitle: { fontSize: 14, fontWeight: '900', color: colors.slate900 },
  menuRow: { backgroundColor: colors.slate50, borderRadius: 14, padding: 14 },
  menuRowText: { fontSize: 13, fontWeight: '800', color: colors.slate800 },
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
