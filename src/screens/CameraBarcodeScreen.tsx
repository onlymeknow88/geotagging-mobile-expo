import { CameraView, useCameraPermissions, type BarcodeScanningResult } from 'expo-camera';
import React, { useRef, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { PrimaryButton } from '../component/ui';
import { useStore } from '../lib/store';
import { colors } from '../lib/theme';
import type { ScreenProps } from '../navigation/types';

/**
 * Scan QR / barcode label tanaman. Bila barcode ditemukan di SQLite,
 * form otomatis terisi sebagai Monitoring (parent_id = tanaman induk).
 */
export function CameraBarcodeScreen({ navigation }: ScreenProps) {
  const store = useStore();
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const handlingRef = useRef(false);

  const handleBarcode = (raw: string) => {
    if (handlingRef.current) return;
    handlingRef.current = true;
    setScanned(true);
    const code = raw.trim();
    const existing = store.tanamans.find((t) => t.barcode === code && t.parentId == null)
      ?? store.tanamans.find((t) => t.barcode === code);

    if (existing) {
      const nama = store.getNamaTanaman(existing.namaTanamanId);
      const petak = store.getPetak(existing.petakId);
      store.setDraft({
        parentId: existing.parentId ?? existing.id,
        blockId: petak.blockId,
        petakId: existing.petakId,
        manualBarcode: existing.barcode,
        jenisTanamanId: nama.jenisTanamanId,
        namaTanamanId: existing.namaTanamanId,
        keteranganTanamanId: 3, // Monitoring
        tinggiTanaman: String(existing.tinggiTanaman + 15),
      });
      Alert.alert(
        'Barcode Ditemukan',
        `${code}\nForm otomatis diisi sebagai Monitoring (parent_id).`,
        [{ text: 'Ke Form', onPress: () => navigation.replace('TanamanForm') }],
      );
    } else {
      store.setDraft({ manualBarcode: code, parentId: null });
      Alert.alert(
        'Barcode Baru',
        `${code}\nBelum ada di database lokal. Barcode dipakai sebagai kode manual di form.`,
        [{ text: 'Ke Form', onPress: () => navigation.replace('TanamanForm') }],
      );
    }
  };

  if (!permission) return <View style={styles.root} />;

  if (!permission.granted) {
    return (
      <View style={[styles.root, styles.center]}>
        <Text style={{ fontSize: 44 }}>▦</Text>
        <Text style={styles.permTitle}>Izin Kamera Diperlukan</Text>
        <Text style={styles.permSub}>Untuk memindai QR label tanaman.</Text>
        <PrimaryButton label="Izinkan Kamera" onPress={requestPermission} style={{ alignSelf: 'stretch' }} />
        <Pressable onPress={navigation.goBack} style={{ padding: 8 }}>
          <Text style={{ color: colors.slate300, fontWeight: '700', fontSize: 12 }}>Kembali</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <CameraView
        style={StyleSheet.absoluteFill}
        facing="back"
        barcodeScannerSettings={{
          barcodeTypes: ['qr', 'code128', 'code39', 'ean13', 'ean8', 'upc_a', 'upc_e', 'itf14'],
        }}
        onBarcodeScanned={scanned ? undefined : (result: BarcodeScanningResult) => handleBarcode(result.data)}
      />
      <View style={styles.overlay}>
        <View style={styles.topBar}>
          <Pressable style={styles.topBtn} onPress={navigation.goBack}>
            <Text style={styles.topBtnText}>‹</Text>
          </Pressable>
          <Text style={styles.topTitle}>Scan QR Code Tanaman</Text>
          <View style={{ width: 44 }} />
        </View>

        <View style={styles.frameWrap}>
          <View style={styles.frame}>
            <View style={[styles.corner, styles.cornerTL]} />
            <View style={[styles.corner, styles.cornerTR]} />
            <View style={[styles.corner, styles.cornerBL]} />
            <View style={[styles.corner, styles.cornerBR]} />
          </View>
          <Text style={styles.hint}>
            Arahkan kamera ke label QR tanaman untuk pencarian riwayat otomatis.
          </Text>
        </View>

        <View style={styles.bottom}>
          <PrimaryButton
            label="Simulasi Scan QR Lama (BLG001010100010001)"
            color={colors.emerald500}
            textColor={colors.slate950}
            onPress={() => handleBarcode('BLG001010100010001')}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.slate950 },
  center: { alignItems: 'center', justifyContent: 'center', padding: 28, gap: 12 },
  permTitle: { color: colors.white, fontSize: 17, fontWeight: '900' },
  permSub: { color: colors.slate300, fontSize: 12, textAlign: 'center' },
  overlay: { flex: 1, justifyContent: 'space-between', padding: 18, backgroundColor: 'rgba(2,6,23,0.35)' },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  topTitle: { color: colors.white, fontSize: 13, fontWeight: '800' },
  topBtn: {
    width: 44, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.14)',
  },
  topBtnText: { color: colors.white, fontSize: 22, fontWeight: '700', marginTop: -3 },
  frameWrap: { alignItems: 'center', gap: 20 },
  frame: {
    width: 230, height: 230, borderRadius: 28,
    borderWidth: 2, borderColor: '#34D399', backgroundColor: 'rgba(6,78,59,0.18)',
  },
  corner: { position: 'absolute', width: 26, height: 26, borderColor: '#34D399' },
  cornerTL: { top: 8, left: 8, borderTopWidth: 4, borderLeftWidth: 4, borderTopLeftRadius: 12 },
  cornerTR: { top: 8, right: 8, borderTopWidth: 4, borderRightWidth: 4, borderTopRightRadius: 12 },
  cornerBL: { bottom: 8, left: 8, borderBottomWidth: 4, borderLeftWidth: 4, borderBottomLeftRadius: 12 },
  cornerBR: { bottom: 8, right: 8, borderBottomWidth: 4, borderRightWidth: 4, borderBottomRightRadius: 12 },
  hint: { color: colors.slate200, fontSize: 12, textAlign: 'center', paddingHorizontal: 24 },
  bottom: { paddingBottom: 12 },
});
