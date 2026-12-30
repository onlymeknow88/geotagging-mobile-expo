import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Svg, { Polygon } from 'react-native-svg';

import { PetakMap } from '../component/PetakMap';
import { AppHeader, PrimaryButton, SegmentedTabs } from '../component/ui';
import { useStore } from '../lib/store';
import { colors } from '../lib/theme';
import type { ScreenProps } from '../navigation/types';

export function PetakScreen({ navigation, params }: ScreenProps) {
  const store = useStore();
  const block = store.getBlock(params.blockId ?? store.blocks[0]?.id ?? 1);
  const [mode, setMode] = useState<'map' | 'list'>('map');
  const [query, setQuery] = useState('');
  const [zoom, setZoom] = useState(1);

  const petaks = useMemo(
    () =>
      store.petaks.filter(
        (p) => p.blockId === block.id && p.name.toLowerCase().includes(query.toLowerCase()),
      ),
    [store.petaks, block.id, query],
  );
  const [selectedId, setSelectedId] = useState<number | undefined>(params.petakId);
  const selected = petaks.find((p) => p.id === selectedId) ?? petaks[0];

  return (
    <View style={styles.root}>
      <AppHeader
        title={block.name}
        subtitle="Peta & Daftar Petak"
        onBack={() => navigation.reset('Home')}
      />
      <View style={styles.toggleWrap}>
        <SegmentedTabs
          value={mode}
          onChange={setMode}
          options={[
            { key: 'map', label: 'Peta Poligon (MapPetaks)' },
            { key: 'list', label: 'Daftar Petak (PetakByBlock)' },
          ]}
        />
      </View>

      {mode === 'map' ? (
        <View style={{ flex: 1 }}>
          <View style={styles.mapTools}>
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Cari nama petak di blok ini…"
              placeholderTextColor={colors.slate400}
              style={styles.searchInput}
            />
            <View style={styles.zoomCol}>
              <Pressable style={styles.zoomBtn} onPress={() => setZoom((z) => Math.min(2, +(z + 0.2).toFixed(1)))}>
                <Text style={styles.zoomText}>+</Text>
              </Pressable>
              <Pressable style={styles.zoomBtn} onPress={() => setZoom((z) => Math.max(0.7, +(z - 0.2).toFixed(1)))}>
                <Text style={styles.zoomText}>−</Text>
              </Pressable>
              <Pressable style={styles.zoomBtn} onPress={() => setZoom(1)}>
                <Text style={[styles.zoomText, { fontSize: 9, color: colors.forest700 }]}>FIT</Text>
              </Pressable>
            </View>
          </View>

          <PetakMap
            petaks={petaks}
            selectedId={selected?.id}
            zoom={zoom}
            height={340}
            onSelect={(p) => setSelectedId(p.id)}
          />

          {selected && (
            <View style={styles.selectedCard}>
              <View style={styles.selectedTop}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.eyebrow}>PETAK TERPILIH</Text>
                  <Text style={styles.selectedName}>{selected.name}</Text>
                  <Text style={styles.selectedMeta}>
                    Luas: <Text style={styles.strong}>{selected.luasPetak} Ha</Text> • Target:{' '}
                    <Text style={styles.strong}>{selected.totalTanaman}</Text> pohon
                  </Text>
                </View>
                <View style={styles.coordChip}>
                  <Text style={styles.coordText}>{selected.koordinat}</Text>
                </View>
              </View>
              <PrimaryButton
                label="Lihat Tanaman di Petak Ini →"
                onPress={() =>
                  navigation.navigate('ListData', { blockId: block.id, petakId: selected.id })
                }
              />
            </View>
          )}
        </View>
      ) : (
        <FlatList
          data={petaks}
          keyExtractor={(p) => String(p.id)}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => {
            const count = store.tanamans.filter(
              (t) => t.petakId === item.id && t.parentId == null,
            ).length;
            return (
              <Pressable
                style={styles.petakRow}
                onPress={() =>
                  navigation.navigate('ListData', { blockId: block.id, petakId: item.id })
                }
              >
                <View style={styles.thumb}>
                  <Svg width={56} height={56} viewBox="0 0 360 300">
                    <Polygon
                      points={item.svgPoints}
                      fill={colors.forest600}
                      fillOpacity={0.35}
                      stroke={colors.forest700}
                      strokeWidth={8}
                    />
                  </Svg>
                </View>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text style={styles.petakName} numberOfLines={1}>{item.name}</Text>
                  <Text style={styles.selectedMeta}>
                    Luas: <Text style={styles.strong}>{item.luasPetak} Ha</Text> • Target:{' '}
                    <Text style={styles.strong}>{item.totalTanaman}</Text>
                  </Text>
                  <View style={styles.petakMetaRow}>
                    <View style={styles.countChip}>
                      <Text style={styles.countText}>{count} Terdata</Text>
                    </View>
                    <Text style={styles.coordText}>{item.koordinat}</Text>
                  </View>
                </View>
              </Pressable>
            );
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.slate50 },
  toggleWrap: { backgroundColor: colors.forest700, paddingHorizontal: 16, paddingBottom: 14 },
  mapTools: { flexDirection: 'row', gap: 10, padding: 12, alignItems: 'flex-start' },
  searchInput: {
    flex: 1, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.slate200,
    borderRadius: 14, paddingHorizontal: 12, paddingVertical: 10, fontSize: 12, color: colors.slate900,
  },
  zoomCol: { gap: 6 },
  zoomBtn: {
    width: 34, height: 34, borderRadius: 12, backgroundColor: colors.white,
    borderWidth: 1, borderColor: colors.slate200, alignItems: 'center', justifyContent: 'center',
  },
  zoomText: { fontSize: 16, fontWeight: '800', color: colors.slate700 },
  selectedCard: {
    backgroundColor: colors.white, borderTopWidth: 1, borderTopColor: colors.slate200,
    padding: 16, gap: 12, marginTop: 'auto',
  },
  selectedTop: { flexDirection: 'row', justifyContent: 'space-between', gap: 10 },
  eyebrow: { fontSize: 9, fontWeight: '900', letterSpacing: 0.6, color: colors.tealBrand },
  selectedName: { fontSize: 15, fontWeight: '900', color: colors.slate900, marginTop: 2 },
  selectedMeta: { fontSize: 11, color: colors.slate500, marginTop: 3 },
  strong: { fontWeight: '800', color: colors.slate800 },
  coordChip: { backgroundColor: colors.slate100, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 5, alignSelf: 'flex-start' },
  coordText: { fontSize: 10, color: colors.slate600, fontVariant: ['tabular-nums'] },
  list: { padding: 16, gap: 12 },
  petakRow: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    backgroundColor: colors.white, borderRadius: 18, borderWidth: 1,
    borderColor: colors.slate200, padding: 14,
  },
  thumb: {
    width: 66, height: 66, borderRadius: 14, backgroundColor: '#E8F0E8',
    borderWidth: 1, borderColor: '#A7F3D0', alignItems: 'center', justifyContent: 'center',
  },
  petakName: { fontSize: 14, fontWeight: '800', color: colors.slate900 },
  petakMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 7 },
  countChip: { backgroundColor: colors.forest50, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  countText: { fontSize: 10, fontWeight: '800', color: colors.forest700 },
});
