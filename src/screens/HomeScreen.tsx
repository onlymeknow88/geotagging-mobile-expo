import React from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { BlockCard } from '../component/cards';
import { CoordinateCard } from '../component/CoordinateCard';
import { useCompass } from '../hooks/useCompass';
import { useCoordinates } from '../hooks/useCoordinates';
import { useStore } from '../lib/store';
import { colors } from '../lib/theme';
import type { ScreenProps } from '../navigation/types';

export function HomeScreen({ navigation }: ScreenProps) {
  const store = useStore();
  const coords = useCoordinates();
  const compass = useCompass();

  return (
    <View style={styles.root}>
      <View style={styles.hero}>
        <View style={styles.heroTop}>
          <View>
            <Text style={styles.hello}>Halo, Operator Lapangan</Text>
            <Text style={styles.name}>{store.user?.name ?? 'Operator'}</Text>
          </View>
          <View style={styles.heroBadges}>
            <Pressable
              onPress={() => navigation.navigate('SyncData', { syncTab: 'unsynced' })}
              style={styles.syncChip}
            >
              <Text style={styles.syncChipText}>☁️ {store.unsyncedCount}</Text>
            </Pressable>
            <Pressable
              onPress={() => store.setOnline(!store.isOnline)}
              style={[
                styles.netChip,
                { backgroundColor: store.isOnline ? 'rgba(16,185,129,0.3)' : 'rgba(245,158,11,0.35)' },
              ]}
            >
              <Text style={styles.netText}>{store.isOnline ? '● Online' : '● Offline'}</Text>
            </Pressable>
          </View>
        </View>

        <Pressable onPress={() => navigation.navigate('Search')} style={styles.searchTrigger}>
          <Text style={{ fontSize: 14 }}>🔍</Text>
          <Text style={styles.searchText}>Cari blok, petak, atau barcode tanaman…</Text>
        </Pressable>
      </View>

      <FlatList
        data={store.blocks}
        keyExtractor={(b) => String(b.id)}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <View style={{ gap: 12, marginBottom: 4 }}>
            <CoordinateCard coords={coords} format={store.cameraSettings.coordFormat} />
            <View style={styles.compassStrip}>
              <Text style={styles.compassText}>
                🧭 Kompas: {compass.heading == null ? 'menunggu sensor…' : `${Math.round(compass.heading)}° ${compass.labelLong}`}
                {compass.source === 'true' ? ' (True North)' : compass.source ? ' (Magnetik)' : ''}
              </Text>
              {compass.needsCalibration && (
                <Text style={styles.calibText}>Kalibrasi: gerakkan HP membentuk angka 8.</Text>
              )}
            </View>
            <View style={styles.listHead}>
              <Text style={styles.listTitle}>DAFTAR BLOK DEMO</Text>
              <Text style={styles.listCount}>{store.blocks.length} Blok</Text>
            </View>
          </View>
        }
        renderItem={({ item }) => (
          <BlockCard
            block={item}
            onPress={() => navigation.navigate('Petak', { blockId: item.id })}
          />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.slate50 },
  hero: {
    backgroundColor: colors.forest700, paddingHorizontal: 20, paddingTop: 14, paddingBottom: 20,
    borderBottomLeftRadius: 28, borderBottomRightRadius: 28,
  },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  hello: { color: '#A7F3D0', fontSize: 11, fontWeight: '600' },
  name: { color: colors.white, fontSize: 18, fontWeight: '900' },
  heroBadges: { flexDirection: 'row', gap: 8 },
  syncChip: { backgroundColor: 'rgba(255,255,255,0.16)', borderRadius: 12, paddingHorizontal: 10, paddingVertical: 6 },
  syncChipText: { color: colors.white, fontSize: 11, fontWeight: '800' },
  netChip: { borderRadius: 12, paddingHorizontal: 10, paddingVertical: 6 },
  netText: { color: colors.white, fontSize: 10, fontWeight: '800' },
  searchTrigger: {
    marginTop: 16, backgroundColor: colors.white, borderRadius: 16,
    paddingHorizontal: 14, paddingVertical: 12, flexDirection: 'row', alignItems: 'center', gap: 10,
  },
  searchText: { color: colors.slate400, fontSize: 12 },
  list: { padding: 16, gap: 12 },
  compassStrip: {
    backgroundColor: colors.white, borderWidth: 1, borderColor: colors.slate200,
    borderRadius: 16, paddingHorizontal: 12, paddingVertical: 10,
  },
  compassText: { fontSize: 12, fontWeight: '700', color: colors.slate800 },
  calibText: { fontSize: 11, color: colors.amber800, marginTop: 2 },
  listHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 2 },
  listTitle: { fontSize: 11, fontWeight: '900', letterSpacing: 0.6, color: colors.slate500 },
  listCount: { fontSize: 11, fontWeight: '700', color: colors.forest700 },
});
