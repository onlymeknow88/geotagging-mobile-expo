import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { AppHeader, EmptyState, SyncBadge, TanamanThumb } from '../component/ui';
import { useStore } from '../lib/store';
import { colors } from '../lib/theme';
import type { ScreenProps } from '../navigation/types';

export function SearchScreen({ navigation }: ScreenProps) {
  const store = useStore();
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();

  const results = useMemo(() => {
    if (!q) return null;
    return {
      blocks: store.blocks.filter(
        (b) => b.name.toLowerCase().includes(q) || b.namaLokasi.toLowerCase().includes(q),
      ),
      petaks: store.petaks.filter((p) => p.name.toLowerCase().includes(q)),
      tanamans: store.tanamans.filter(
        (t) =>
          store.getNamaTanaman(t.namaTanamanId).name.toLowerCase().includes(q) ||
          t.barcode.toLowerCase().includes(q),
      ),
    };
  }, [q, store]);

  const history = [...store.tanamans].reverse();

  return (
    <View style={styles.root}>
      <AppHeader title="Pencarian" subtitle="Blok • Petak • Tanaman" onBack={navigation.goBack} />
      <View style={styles.searchBar}>
        <Text>🔍</Text>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Cari tanaman, barcode, petak, blok…"
          placeholderTextColor={colors.slate400}
          style={styles.input}
          autoFocus
        />
        {!!query && (
          <Pressable onPress={() => setQuery('')} hitSlop={8}>
            <Text style={styles.clear}>✕</Text>
          </Pressable>
        )}
      </View>

      {results === null ? (
        <FlatList
          data={history}
          keyExtractor={(t) => String(t.id)}
          numColumns={2}
          columnWrapperStyle={{ gap: 12 }}
          contentContainerStyle={styles.grid}
          ListHeaderComponent={
            <View style={styles.listHead}>
              <Text style={styles.listTitle}>HISTORY TANAMAN</Text>
              <Text style={styles.listCount}>{history.length} entri</Text>
            </View>
          }
          renderItem={({ item }) => (
            <Pressable
              style={styles.historyCard}
              onPress={() => navigation.navigate('DetailTanaman', { tanamanId: item.id })}
            >
              <View>
                <TanamanThumb uri={item.fotoUri} size={140} />
                <View style={styles.historySync}>
                  <SyncBadge isSync={item.isSync} />
                </View>
              </View>
              <Text style={styles.historyName} numberOfLines={1}>
                {store.getNamaTanaman(item.namaTanamanId).name}
              </Text>
              <Text style={styles.historyBarcode} numberOfLines={1}>
                {item.barcode}
              </Text>
            </Pressable>
          )}
        />
      ) : (
        <FlatList
          data={[
            ...results.blocks.map((b) => ({ kind: 'block' as const, id: `b${b.id}`, block: b })),
            ...results.petaks.map((p) => ({ kind: 'petak' as const, id: `p${p.id}`, petak: p })),
            ...results.tanamans.map((t) => ({ kind: 'tanaman' as const, id: `t${t.id}`, tanaman: t })),
          ]}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          ListHeaderComponent={
            <Text style={styles.resultCount}>
              {results.blocks.length + results.petaks.length + results.tanamans.length} hasil
              lintas tabel ({store.isOnline ? 'API search-geotagging' : 'SQLite UNION ALL'})
            </Text>
          }
          ListEmptyComponent={
            <EmptyState icon="🔍" title={`Tidak ada hasil untuk "${query}"`} />
          }
          renderItem={({ item }) => {
            if (item.kind === 'block') {
              return (
                <Pressable
                  style={styles.resultRow}
                  onPress={() => navigation.navigate('Petak', { blockId: item.block.id })}
                >
                  <View>
                    <Text style={[styles.kindChip, { backgroundColor: '#DCFCE7', color: colors.forest700 }]}>BLOCK</Text>
                    <Text style={styles.resultTitle}>{item.block.name}</Text>
                  </View>
                  <Text style={styles.chevron}>›</Text>
                </Pressable>
              );
            }
            if (item.kind === 'petak') {
              return (
                <Pressable
                  style={styles.resultRow}
                  onPress={() =>
                    navigation.navigate('ListData', { blockId: item.petak.blockId, petakId: item.petak.id })
                  }
                >
                  <View>
                    <Text style={[styles.kindChip, { backgroundColor: '#CCFBF1', color: '#115E59' }]}>PETAK</Text>
                    <Text style={styles.resultTitle}>
                      {item.petak.name} • {item.petak.luasPetak} Ha
                    </Text>
                  </View>
                  <Text style={styles.chevron}>›</Text>
                </Pressable>
              );
            }
            return (
              <Pressable
                style={styles.resultRow}
                onPress={() => navigation.navigate('DetailTanaman', { tanamanId: item.tanaman.id })}
              >
                <View>
                  <Text style={[styles.kindChip, { backgroundColor: colors.amber100, color: colors.amber800 }]}>TANAMAN</Text>
                  <Text style={styles.resultTitle}>
                    {store.getNamaTanaman(item.tanaman.namaTanamanId).name}
                  </Text>
                  <Text style={styles.historyBarcode}>{item.tanaman.barcode}</Text>
                </View>
                <Text style={styles.chevron}>›</Text>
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
  searchBar: {
    flexDirection: 'row', alignItems: 'center', gap: 8, margin: 16, marginBottom: 4,
    backgroundColor: colors.white, borderWidth: 1, borderColor: colors.slate200,
    borderRadius: 16, paddingHorizontal: 14,
  },
  input: { flex: 1, paddingVertical: 12, fontSize: 13, color: colors.slate900 },
  clear: { color: colors.slate400, fontWeight: '800' },
  grid: { padding: 16, gap: 12 },
  list: { padding: 16, gap: 10 },
  listHead: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  listTitle: { fontSize: 11, fontWeight: '900', letterSpacing: 0.6, color: colors.slate500 },
  listCount: { fontSize: 11, color: colors.slate400 },
  historyCard: {
    flex: 1, backgroundColor: colors.white, borderRadius: 18, borderWidth: 1,
    borderColor: colors.slate200, padding: 8, gap: 2,
  },
  historySync: { position: 'absolute', top: 6, right: 6 },
  historyName: { fontSize: 12, fontWeight: '800', color: colors.slate900, marginTop: 6 },
  historyBarcode: { fontSize: 10, color: colors.slate500 },
  resultCount: { fontSize: 11, fontWeight: '700', color: colors.slate500, marginBottom: 4 },
  resultRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: colors.white, borderRadius: 16, borderWidth: 1,
    borderColor: colors.slate200, padding: 14,
  },
  kindChip: {
    alignSelf: 'flex-start', fontSize: 9, fontWeight: '900', letterSpacing: 0.5,
    borderRadius: 6, paddingHorizontal: 7, paddingVertical: 2, overflow: 'hidden',
  },
  resultTitle: { fontSize: 13, fontWeight: '800', color: colors.slate900, marginTop: 5 },
  chevron: { fontSize: 20, color: colors.slate400 },
});
