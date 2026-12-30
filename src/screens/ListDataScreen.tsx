import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { TanamanCard } from '../component/cards';
import { TanamanMap } from '../component/PetakMap';
import { AppHeader, EmptyState } from '../component/ui';
import { useStore } from '../lib/store';
import { colors } from '../lib/theme';
import type { ScreenProps } from '../navigation/types';

type Filter = 'all' | 1 | 2 | 3;

export function ListDataScreen({ navigation, params }: ScreenProps) {
  const store = useStore();
  const petak = store.getPetak(params.petakId ?? store.petaks[0]?.id ?? 101);
  const [filter, setFilter] = useState<Filter>('all');

  const allInPetak = useMemo(
    () => store.tanamans.filter((t) => t.petakId === petak.id && t.parentId == null),
    [store.tanamans, petak.id],
  );
  const filtered =
    filter === 'all' ? allInPetak : allInPetak.filter((t) => t.kondisiTanamanId === filter);

  const filters: { key: Filter; label: string }[] = [
    { key: 'all', label: `Semua (${allInPetak.length})` },
    { key: 1, label: 'Sehat' },
    { key: 2, label: 'Merana' },
    { key: 3, label: 'Mati' },
  ];

  return (
    <View style={styles.root}>
      <AppHeader
        title={petak.name}
        subtitle="MapTanaman & ListTanaman"
        onBack={navigation.goBack}
        right={
          <View style={styles.countChip}>
            <Text style={styles.countText}>{allInPetak.length} Induk</Text>
          </View>
        }
      />

      <View>
        <TanamanMap
          petak={petak}
          tanamans={allInPetak}
          dotColor={(t) => store.getKondisi(t.kondisiTanamanId).dot}
          onSelect={(t) => navigation.navigate('DetailTanaman', { tanamanId: t.id })}
          height={190}
        />
        <View style={styles.legend}>
          {store.kondisiTanamans.map((k) => (
            <View key={k.id} style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: k.dot }]} />
              <Text style={styles.legendText}>{k.name}</Text>
            </View>
          ))}
        </View>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterBar}
        contentContainerStyle={styles.filterContent}
      >
        {filters.map((f) => {
          const active = filter === f.key;
          return (
            <Pressable
              key={String(f.key)}
              onPress={() => setFilter(f.key)}
              style={[styles.filterPill, active && styles.filterPillActive]}
            >
              <Text style={[styles.filterText, active && styles.filterTextActive]}>{f.label}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <FlatList
        data={filtered}
        keyExtractor={(t) => String(t.id)}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <EmptyState icon="🌱" title="Belum ada data tanaman pada filter ini." />
        }
        renderItem={({ item }) => (
          <TanamanCard
            tanaman={item}
            onPress={() => navigation.navigate('DetailTanaman', { tanamanId: item.id })}
          />
        )}
      />

      <Pressable
        style={styles.fab}
        onPress={() => {
          store.resetDraft(petak.blockId, petak.id);
          navigation.navigate('TanamanForm', { blockId: petak.blockId, petakId: petak.id });
        }}
      >
        <Text style={styles.fabText}>+</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.slate50 },
  countChip: { backgroundColor: 'rgba(255,255,255,0.16)', borderRadius: 10, paddingHorizontal: 10, paddingVertical: 5 },
  countText: { color: colors.white, fontSize: 11, fontWeight: '800' },
  legend: {
    position: 'absolute', left: 10, bottom: 10, flexDirection: 'row', gap: 12,
    backgroundColor: 'rgba(255,255,255,0.92)', borderRadius: 10,
    paddingHorizontal: 10, paddingVertical: 5,
  },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  legendText: { fontSize: 10, fontWeight: '700', color: colors.slate700 },
  filterBar: { backgroundColor: colors.white, borderBottomWidth: 1, borderBottomColor: colors.slate200, flexGrow: 0 },
  filterContent: { paddingHorizontal: 16, paddingVertical: 10, gap: 8 },
  filterPill: { borderRadius: 999, paddingHorizontal: 14, paddingVertical: 6, backgroundColor: colors.slate100 },
  filterPillActive: { backgroundColor: colors.forest700 },
  filterText: { fontSize: 11, fontWeight: '800', color: colors.slate600 },
  filterTextActive: { color: colors.white },
  list: { padding: 16, paddingBottom: 96, gap: 10 },
  fab: {
    position: 'absolute', right: 20, bottom: 24, width: 58, height: 58, borderRadius: 20,
    backgroundColor: colors.forest700, alignItems: 'center', justifyContent: 'center',
    shadowColor: colors.slate900, shadowOpacity: 0.25, shadowRadius: 10, elevation: 6,
  },
  fabText: { color: colors.white, fontSize: 30, fontWeight: '700', marginTop: -2 },
});
