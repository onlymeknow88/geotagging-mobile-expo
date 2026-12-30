import React from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { useStore } from '../lib/store';
import { colors } from '../lib/theme';
import type { ScreenProps } from '../navigation/types';

export function ProfileScreen({ navigation }: ScreenProps) {
  const store = useStore();
  const initials = (store.user?.name ?? 'OP')
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const menu = [
    {
      icon: '☁️', bg: colors.amber100, title: 'Sync Data (Upload)',
      sub: 'Unggah SQLite → Server & Blob Storage',
      badge: String(store.unsyncedCount),
      badgeBg: store.unsyncedCount > 0 ? colors.amber500 : '#DCFCE7',
      badgeFg: store.unsyncedCount > 0 ? colors.white : colors.forest700,
      onPress: () => navigation.navigate('SyncData', { syncTab: 'unsynced' }),
    },
    {
      icon: '📄', bg: '#DCFCE7', title: 'Export Data (CSV)',
      sub: 'Ekspor tabel tanamans untuk dibagikan',
      onPress: () => navigation.navigate('ExportTanaman'),
    },
    {
      icon: '🗂️', bg: '#CCFBF1', title: 'Backup History',
      sub: 'Riwayat sinkronisasi & restore draft',
      onPress: () => navigation.navigate('SyncData', { syncTab: 'history' }),
    },
    {
      icon: '🔄', bg: colors.slate100, title: 'Sync Master Data',
      sub: 'Tarik ulang 9 dataset dari server',
      onPress: () => navigation.navigate('SyncLoading'),
    },
  ];

  return (
    <View style={styles.root}>
      <View style={styles.hero}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>
        <Text style={styles.name}>{store.user?.name ?? 'Operator'}</Text>
        <Text style={styles.email}>{store.user?.email ?? '-'}</Text>
        <View style={styles.sessionChip}>
          <View style={styles.sessionDot} />
          <Text style={styles.sessionText}>Sesi Aktif • GeoTagging v1.0.4</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {menu.map((item) => (
          <Pressable key={item.title} onPress={item.onPress} style={styles.menuItem}>
            <View style={[styles.menuIcon, { backgroundColor: item.bg }]}>
              <Text style={{ fontSize: 17 }}>{item.icon}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.menuTitle}>{item.title}</Text>
              <Text style={styles.menuSub}>{item.sub}</Text>
            </View>
            {item.badge ? (
              <View style={[styles.badge, { backgroundColor: item.badgeBg }]}>
                <Text style={[styles.badgeText, { color: item.badgeFg }]}>{item.badge}</Text>
              </View>
            ) : (
              <Text style={styles.chevron}>›</Text>
            )}
          </Pressable>
        ))}

        <Pressable
          style={styles.signOut}
          onPress={async () => {
            await store.signOut();
            Alert.alert('Sign Out', 'Berhasil Sign Out (isActive = 0).');
            navigation.reset('SignIn');
          }}
        >
          <Text style={styles.signOutText}>Sign Out</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.slate50 },
  hero: {
    backgroundColor: colors.forest700, alignItems: 'center',
    paddingTop: 22, paddingBottom: 30,
    borderBottomLeftRadius: 32, borderBottomRightRadius: 32,
  },
  avatar: {
    width: 66, height: 66, borderRadius: 33, alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(16,185,129,0.3)', borderWidth: 2, borderColor: '#6EE7B7',
  },
  avatarText: { color: colors.white, fontSize: 20, fontWeight: '900' },
  name: { color: colors.white, fontSize: 16, fontWeight: '900', marginTop: 10 },
  email: { color: '#A7F3D0', fontSize: 12, marginTop: 2 },
  sessionChip: {
    flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 10,
    backgroundColor: 'rgba(255,255,255,0.16)', borderRadius: 999,
    paddingHorizontal: 12, paddingVertical: 4,
  },
  sessionDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#6EE7B7' },
  sessionText: { color: colors.white, fontSize: 10, fontWeight: '800' },
  content: { padding: 16, gap: 10 },
  menuItem: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: colors.white, borderRadius: 18, borderWidth: 1,
    borderColor: colors.slate200, padding: 14,
  },
  menuIcon: { width: 42, height: 42, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  menuTitle: { fontSize: 13, fontWeight: '800', color: colors.slate900 },
  menuSub: { fontSize: 11, color: colors.slate500, marginTop: 1 },
  badge: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3 },
  badgeText: { fontSize: 12, fontWeight: '900' },
  chevron: { fontSize: 20, color: colors.slate400 },
  signOut: {
    marginTop: 8, borderRadius: 18, paddingVertical: 14, alignItems: 'center',
    backgroundColor: colors.red50, borderWidth: 1, borderColor: '#FECACA',
  },
  signOutText: { color: '#B91C1C', fontSize: 13, fontWeight: '800' },
});
