import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { PrimaryButton } from '../component/ui';
import { useStore } from '../lib/store';
import { colors } from '../lib/theme';
import type { ScreenProps } from '../navigation/types';

const TABLES = [
  'users', 'blocks', 'petaks', 'tahapans', 'jenis_tanamans',
  'nama_tanamans', 'kondisi_tanamans', 'keterangan_tanamans', 'tanamans', 'camera_settings',
];

export function SplashScreen({ navigation }: ScreenProps) {
  const store = useStore();
  const counts: Record<string, number> = {
    users: store.user ? 1 : 0,
    blocks: store.blocks.length,
    petaks: store.petaks.length,
    tahapans: store.tahapans.length,
    jenis_tanamans: store.jenisTanamans.length,
    nama_tanamans: store.namaTanamans.length,
    kondisi_tanamans: store.kondisiTanamans.length,
    keterangan_tanamans: store.keteranganTanamans.length,
    tanamans: store.tanamans.length,
    camera_settings: 1,
  };

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content}>
      <View style={styles.hero}>
        <View style={styles.logoBox}>
          <Text style={{ fontSize: 34 }}>📍</Text>
        </View>
        <View style={styles.versionChip}>
          <Text style={styles.versionText}>OFFLINE-FIRST MOBILE • v1.0.4</Text>
        </View>
        <Text style={styles.title}>GeoTagging Mobile</Text>
        <Text style={styles.subtitle}>Land rehabilitation monitoring • Ayah2Ngoding</Text>
      </View>

      <View style={styles.dbCard}>
        <View style={styles.dbHeader}>
          <Text style={styles.dbTitle}>Inisialisasi SQLite (geotag.db)</Text>
          <Text style={styles.dbOk}>{store.ready ? '10/10 Tabel OK' : 'Memuat…'}</Text>
        </View>
        <View style={styles.tableGrid}>
          {TABLES.map((t) => (
            <View key={t} style={styles.tableItem}>
              <Text style={styles.check}>✓</Text>
              <Text style={styles.tableName} numberOfLines={1}>
                {t} ({counts[t] ?? 0})
              </Text>
            </View>
          ))}
        </View>
        {!!store.loadError && <Text style={styles.error}>{store.loadError}</Text>}
        <View style={styles.tokenRow}>
          <Text style={styles.tokenLabel}>Status Token Sistem</Text>
          <Text style={styles.tokenValue}>
            {store.user?.expiredAt ? `Valid s/d ${store.user.expiredAt}` : '-'}
          </Text>
        </View>
      </View>

      <View style={{ gap: 10 }}>
        <PrimaryButton
          label="Masuk ke Aplikasi (SignIn)"
          color={colors.white}
          textColor={colors.forest800}
          onPress={() => navigation.navigate('SignIn')}
        />
        <PrimaryButton
          label="Langsung ke MainApp (Sesi Aktif)"
          color="rgba(255,255,255,0.16)"
          onPress={() => navigation.reset('Home')}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.forest900 },
  content: { padding: 24, gap: 24, justifyContent: 'space-between', flexGrow: 1 },
  hero: { alignItems: 'center', marginTop: 24 },
  logoBox: {
    width: 72, height: 72, borderRadius: 20, alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(16,185,129,0.2)', borderWidth: 1, borderColor: 'rgba(52,211,153,0.45)',
    marginBottom: 14,
  },
  versionChip: {
    backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: 999,
    paddingHorizontal: 10, paddingVertical: 3, marginBottom: 8,
  },
  versionText: { color: '#A7F3D0', fontSize: 9, fontWeight: '800', letterSpacing: 0.6 },
  title: { color: colors.white, fontSize: 26, fontWeight: '900' },
  subtitle: { color: '#A7F3D0', fontSize: 12, marginTop: 4 },
  dbCard: {
    backgroundColor: 'rgba(2,6,23,0.5)', borderRadius: 20, padding: 16,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)', gap: 12,
  },
  dbHeader: { flexDirection: 'row', justifyContent: 'space-between' },
  dbTitle: { color: '#6EE7B7', fontSize: 11, fontWeight: '800' },
  dbOk: { color: '#6EE7B7', fontSize: 11, fontWeight: '800' },
  tableGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tableItem: {
    flexDirection: 'row', alignItems: 'center', gap: 5, width: '48%',
    backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 5,
  },
  check: { color: '#4ADE80', fontSize: 11, fontWeight: '900' },
  tableName: { color: colors.slate200, fontSize: 10, flex: 1 },
  error: { color: '#FCA5A5', fontSize: 11 },
  tokenRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.12)', paddingTop: 10,
  },
  tokenLabel: { color: colors.slate300, fontSize: 11 },
  tokenValue: { color: '#6EE7B7', fontSize: 11, fontWeight: '800' },
});
