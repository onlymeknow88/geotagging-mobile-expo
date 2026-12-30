import React, { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { PrimaryButton } from '../component/ui';
import { useStore } from '../lib/store';
import { colors } from '../lib/theme';
import type { ScreenProps } from '../navigation/types';

export function SignInScreen({ navigation }: ScreenProps) {
  const store = useStore();
  const [email, setEmail] = useState('demo@example.com');
  const [password, setPassword] = useState('demo1234');
  const [busy, setBusy] = useState(false);

  const handleSignIn = async () => {
    if (!email.trim() || !password) {
      Alert.alert('SignIn', 'Email dan kata sandi wajib diisi.');
      return;
    }
    setBusy(true);
    try {
      const ok = await store.signIn(email, password);
      if (!ok) {
        Alert.alert('SignIn Gagal', 'Email atau kata sandi tidak cocok dengan data SQLite lokal.');
        return;
      }
      navigation.reset(store.isOnline ? 'SyncLoading' : 'Home');
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.root}>
      <View style={styles.hero}>
        <View style={styles.heroTop}>
          <Text style={styles.brand}>GeoTagging v1.0.4</Text>
          <Pressable
            onPress={() => store.setOnline(!store.isOnline)}
            style={[styles.netChip, { backgroundColor: store.isOnline ? 'rgba(16,185,129,0.3)' : 'rgba(245,158,11,0.35)' }]}
          >
            <Text style={styles.netText}>{store.isOnline ? '● Online Auth' : '● Offline SQLite Auth'}</Text>
          </Pressable>
        </View>
        <Text style={styles.title}>Selamat Datang</Text>
        <Text style={styles.subtitle}>Masuk menggunakan akun operator lapangan (demo).</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>EMAIL OPERATOR</Text>
        <TextInput
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          style={styles.input}
          placeholder="demo@example.com"
          placeholderTextColor={colors.slate400}
        />
        <Text style={styles.label}>KATA SANDI</Text>
        <TextInput
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          style={styles.input}
          placeholder="••••••"
          placeholderTextColor={colors.slate400}
        />
        <View style={styles.infoBox}>
          <Text style={styles.infoText}>
            🛡️ Validasi akun tersimpan di tabel users SQLite lokal (signInActionSqlite)
            sehingga tetap dapat login di area tanpa sinyal. Ketuk chip Online/Offline
            untuk mencoba mode offline.
          </Text>
        </View>
        <PrimaryButton label="Masuk Sekarang" onPress={handleSignIn} loading={busy} />
      </View>

      <Text style={styles.footer}>GeoTagging Mobile • Ayah2Ngoding</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.slate50 },
  hero: {
    backgroundColor: colors.forest700, paddingHorizontal: 24, paddingTop: 24, paddingBottom: 44,
    borderBottomLeftRadius: 32, borderBottomRightRadius: 32,
  },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 22 },
  brand: { color: '#A7F3D0', fontSize: 12, fontWeight: '800' },
  netChip: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 5 },
  netText: { color: colors.white, fontSize: 10, fontWeight: '800' },
  title: { color: colors.white, fontSize: 24, fontWeight: '900' },
  subtitle: { color: '#D1FAE5', fontSize: 12, marginTop: 4 },
  card: {
    backgroundColor: colors.white, borderRadius: 24, marginHorizontal: 20, marginTop: -28,
    padding: 20, gap: 8, borderWidth: 1, borderColor: colors.slate100,
    shadowColor: colors.slate900, shadowOpacity: 0.08, shadowRadius: 12, elevation: 3,
  },
  label: { fontSize: 10, fontWeight: '800', letterSpacing: 0.6, color: colors.slate600, marginTop: 6 },
  input: {
    backgroundColor: colors.slate50, borderWidth: 1, borderColor: colors.slate200,
    borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14, fontWeight: '600',
    color: colors.slate900,
  },
  infoBox: {
    backgroundColor: colors.forest50, borderWidth: 1, borderColor: '#A7F3D0',
    borderRadius: 14, padding: 12, marginVertical: 8,
  },
  infoText: { fontSize: 11, lineHeight: 16, color: colors.forest800 },
  footer: { textAlign: 'center', color: colors.slate400, fontSize: 11, marginTop: 22 },
});
