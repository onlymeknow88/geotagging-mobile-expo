import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useStore } from '../lib/store';
import { colors } from '../lib/theme';
import type { Block, Tanaman } from '../lib/types';
import { Badge, SyncBadge, TanamanThumb } from './ui';

export function BlockCard({ block, onPress }: { block: Block; onPress: () => void }) {
  const store = useStore();
  const tahapan = store.getTahapan(block.tahapanId);
  const petaks = store.petaks.filter((p) => p.blockId === block.id);
  const petakIds = petaks.map((p) => p.id);
  const tanamanCount = store.tanamans.filter(
    (t) => petakIds.includes(t.petakId) && t.parentId == null,
  ).length;

  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
      <View style={styles.rowBetween}>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={styles.eyebrow}>{block.perusahaan.toUpperCase()}</Text>
          <Text style={styles.title}>{block.name}</Text>
        </View>
        <Badge label={tahapan.name} bg={tahapan.color} fg={tahapan.textColor} />
      </View>
      <Text style={styles.sub} numberOfLines={1}>
        📍 {block.namaLokasi}, {block.provinsi}
      </Text>
      <View style={styles.footer}>
        <Text style={styles.meta}>
          <Text style={styles.metaStrong}>{petaks.length}</Text> Petak
          {'   ·   '}
          <Text style={styles.metaStrong}>{tanamanCount}</Text> Tanaman
        </Text>
        <Text style={styles.link}>Peta Petak ›</Text>
      </View>
    </Pressable>
  );
}

export function TanamanCard({
  tanaman,
  onPress,
  selected,
  checkbox,
}: {
  tanaman: Tanaman;
  onPress: () => void;
  selected?: boolean;
  checkbox?: boolean;
}) {
  const store = useStore();
  const nama = store.getNamaTanaman(tanaman.namaTanamanId);
  const kondisi = store.getKondisi(tanaman.kondisiTanamanId);
  const keterangan = store.getKeterangan(tanaman.keteranganTanamanId);

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        styles.tanamanRow,
        selected && styles.cardSelected,
        pressed && styles.pressed,
      ]}
    >
      {checkbox && (
        <Text style={{ fontSize: 18, color: selected ? colors.forest700 : colors.slate300 }}>
          {selected ? '☑' : '☐'}
        </Text>
      )}
      <TanamanThumb uri={tanaman.fotoUri} size={56} />
      <View style={{ flex: 1, minWidth: 0 }}>
        <View style={styles.rowBetween}>
          <Text style={styles.tanamanTitle} numberOfLines={1}>
            {nama.name}
          </Text>
          <SyncBadge isSync={tanaman.isSync} />
        </View>
        <Text style={styles.barcode} numberOfLines={1}>
          {tanaman.barcode}
        </Text>
        <View style={styles.badgeRow}>
          <Badge label={kondisi.name} bg={kondisi.color} fg={kondisi.textColor} />
          <Badge label={keterangan.name} bg={keterangan.color} fg={keterangan.textColor} />
          <Text style={styles.meta}>{tanaman.tinggiTanaman} cm</Text>
          <Text style={styles.meta}>🧭 {Math.round(tanaman.gpsDirection)}°</Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.slate200,
    padding: 14,
    gap: 6,
  },
  cardSelected: { borderColor: colors.forest600, backgroundColor: '#F0FDF4' },
  pressed: { opacity: 0.82 },
  tanamanRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 },
  eyebrow: { fontSize: 9, fontWeight: '800', letterSpacing: 0.6, color: colors.tealBrand },
  title: { fontSize: 14, fontWeight: '800', color: colors.slate900, marginTop: 2 },
  tanamanTitle: { fontSize: 13, fontWeight: '800', color: colors.slate900, flex: 1 },
  sub: { fontSize: 11, color: colors.slate500 },
  barcode: { fontSize: 10, color: colors.slate500, letterSpacing: 0.4, marginTop: 1 },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: colors.slate100,
    paddingTop: 10,
    marginTop: 2,
  },
  meta: { fontSize: 11, color: colors.slate600, fontWeight: '600' },
  metaStrong: { color: colors.forest700, fontWeight: '800' },
  link: { fontSize: 11, fontWeight: '800', color: colors.forest700 },
  badgeRow: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginTop: 6 },
});
