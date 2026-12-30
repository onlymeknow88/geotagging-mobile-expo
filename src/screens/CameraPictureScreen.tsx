import { CameraView, useCameraPermissions } from 'expo-camera';
import React, { useRef, useState } from 'react';
import {
  Alert,
  Image,
  Modal,
  Pressable,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { captureRef } from 'react-native-view-shot';

import { generateBarcode } from '../helper/barcode';
import { COORD_FORMATS } from '../helper/coordinate';
import { nowSqlite } from '../helper/format';
import { CompassDial } from '../component/CompassDial';
import { CoordinateCard } from '../component/CoordinateCard';
import { PrimaryButton } from '../component/ui';
import { WatermarkOverlay } from '../component/WatermarkOverlay';
import { useCompass } from '../hooks/useCompass';
import { useCoordinates } from '../hooks/useCoordinates';
import { useNow } from '../hooks/useNow';
import { persistPhoto } from '../lib/photo';
import { useStore } from '../lib/store';
import { colors } from '../lib/theme';
import type { GeoTagPhoto } from '../lib/types';
import type { ScreenProps } from '../navigation/types';

interface FrozenMeta {
  latitude: number;
  longitude: number;
  accuracy: number | null;
  altitude: number | null;
  heading: number;
  headingSource: GeoTagPhoto['headingSource'];
  capturedAt: Date;
}

/**
 * Kamera geo-tag: preview live dengan dial kompas + koordinat GPS asli,
 * shutter membekukan metadata, lalu watermark dibakar ke file foto
 * (capture komposit foto + overlay) sebelum kembali ke form.
 */
export function CameraPictureScreen({ navigation }: ScreenProps) {
  const store = useStore();
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const compositeRef = useRef<any>(null);
  const compass = useCompass();
  const coords = useCoordinates();
  const now = useNow();
  const [torch, setTorch] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [capturedUri, setCapturedUri] = useState<string | null>(null);
  const [frozen, setFrozen] = useState<FrozenMeta | null>(null);
  const [busy, setBusy] = useState(false);

  const block = store.getBlock(store.draft.blockId);
  const barcode =
    store.draft.manualBarcode ||
    generateBarcode(block.initial, block.id, store.draft.petakId, store.jalurNumber, store.seqNumber);

  if (!permission) {
    return <View style={styles.root} />;
  }

  if (!permission.granted) {
    return (
      <View style={[styles.root, styles.center]}>
        <Text style={{ fontSize: 44 }}>📷</Text>
        <Text style={styles.permTitle}>Izin Kamera Diperlukan</Text>
        <Text style={styles.permSub}>
          GeoTagging Mobile memakai kamera untuk foto tanaman geo-tag dengan
          watermark kompas dan koordinat GPS.
        </Text>
        <PrimaryButton label="Izinkan Kamera" onPress={requestPermission} style={{ alignSelf: 'stretch' }} />
        <Pressable onPress={navigation.goBack} style={{ padding: 8 }}>
          <Text style={{ color: colors.slate300, fontWeight: '700', fontSize: 12 }}>Kembali</Text>
        </Pressable>
      </View>
    );
  }

  const takePhoto = async () => {
    if (!cameraRef.current || busy) return;
    if (coords.latitude == null || coords.longitude == null) {
      Alert.alert(
        'GPS Belum Siap',
        'Koordinat belum terbaca. Tunggu akurasi GPS muncul, atau tetap ambil foto tanpa koordinat?',
        [
          { text: 'Tunggu GPS', style: 'cancel' },
          { text: 'Tetap Ambil', onPress: () => void capture() },
        ],
      );
      return;
    }
    await capture();
  };

  const capture = async () => {
    if (!cameraRef.current) return;
    setBusy(true);
    try {
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.92, exif: true });
      if (!photo?.uri) throw new Error('Kamera tidak mengembalikan foto.');
      setFrozen({
        latitude: coords.latitude ?? 0,
        longitude: coords.longitude ?? 0,
        accuracy: coords.accuracy,
        altitude: coords.altitude,
        heading: compass.heading ?? 0,
        headingSource: compass.source,
        capturedAt: new Date(),
      });
      setCapturedUri(photo.uri);
    } catch (e) {
      Alert.alert('Gagal Memotret', e instanceof Error ? e.message : 'Terjadi kesalahan kamera.');
    } finally {
      setBusy(false);
    }
  };

  const usePhoto = async () => {
    if (!capturedUri || !frozen || busy) return;
    setBusy(true);
    try {
      // Bakar watermark: capture komposit (foto + overlay kompas/koordinat).
      const burnedUri = await captureRef(compositeRef, {
        format: 'jpg',
        quality: 0.92,
        result: 'tmpfile',
      });
      const savedUri = await persistPhoto(burnedUri, 'geotag');
      store.setDraft({
        photo: {
          uri: savedUri,
          latitude: frozen.latitude,
          longitude: frozen.longitude,
          accuracy: frozen.accuracy,
          altitude: frozen.altitude,
          heading: frozen.heading,
          headingSource: frozen.headingSource,
          capturedAt: nowSqlite(frozen.capturedAt),
        },
      });
      navigation.goBack();
    } catch (e) {
      Alert.alert('Gagal Menyimpan Foto', e instanceof Error ? e.message : 'Terjadi kesalahan.');
    } finally {
      setBusy(false);
    }
  };

  // ----- Mode pratinjau hasil jepretan (watermark dibakar dari sini) -----
  if (capturedUri && frozen) {
    return (
      <View style={styles.root}>
        <View style={styles.topBar}>
          <Pressable style={styles.topBtn} onPress={() => setCapturedUri(null)}>
            <Text style={styles.topBtnText}>‹ Ulangi</Text>
          </Pressable>
          <Text style={styles.topTitle}>Pratinjau Geo-Tag</Text>
          <View style={{ width: 76 }} />
        </View>

        <View ref={compositeRef} collapsable={false} style={styles.viewfinder}>
          <Image source={{ uri: capturedUri }} style={StyleSheet.absoluteFill} resizeMode="cover" />
          <WatermarkOverlay
            settings={store.cameraSettings}
            latitude={frozen.latitude}
            longitude={frozen.longitude}
            accuracy={frozen.accuracy}
            heading={frozen.heading}
            headingSource={frozen.headingSource}
            now={frozen.capturedAt}
            barcode={barcode}
          />
        </View>

        <View style={styles.previewActions}>
          <View style={{ flex: 1 }}>
            <PrimaryButton label="Ambil Ulang" color={colors.slate700} onPress={() => setCapturedUri(null)} />
          </View>
          <View style={{ flex: 1 }}>
            <PrimaryButton label="✓ Pakai Foto Ini" onPress={usePhoto} loading={busy} />
          </View>
        </View>
      </View>
    );
  }

  // ----- Mode kamera live -----
  return (
    <View style={styles.root}>
      <View style={styles.topBar}>
        <Pressable style={styles.topBtn} onPress={navigation.goBack}>
          <Text style={styles.topBtnText}>‹</Text>
        </Pressable>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Pressable
            style={[styles.topBtn, torch && { backgroundColor: colors.amber500 }]}
            onPress={() => setTorch((v) => !v)}
          >
            <Text style={[styles.topBtnText, torch && { color: colors.slate950 }]}>
              ⚡ {torch ? 'ON' : 'OFF'}
            </Text>
          </Pressable>
          <Pressable style={styles.topBtn} onPress={() => void coords.refresh()}>
            <Text style={styles.topBtnText}>↻ GPS</Text>
          </Pressable>
          <Pressable style={styles.topBtn} onPress={() => setSettingsOpen(true)}>
            <Text style={styles.topBtnText}>⚙️</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.viewfinder}>
        <CameraView ref={cameraRef} style={StyleSheet.absoluteFill} facing="back" enableTorch={torch} />
        <WatermarkOverlay
          settings={store.cameraSettings}
          latitude={coords.latitude}
          longitude={coords.longitude}
          accuracy={coords.accuracy}
          heading={compass.heading}
          headingSource={compass.source}
          now={now}
          barcode={barcode}
        />
      </View>

      <View style={styles.bottomPanel}>
        <CoordinateCard coords={coords} format={store.cameraSettings.coordFormat} dark />
        <View style={styles.compassRow}>
          <CompassDial heading={compass.heading} size={64} dark />
          <View style={{ flex: 1 }}>
            <Text style={styles.compassInfo}>
              🧭 {compass.heading == null ? 'Menunggu sensor kompas…' : `${Math.round(compass.heading)}° ${compass.labelLong}`}
              {compass.source === 'true' ? ' · True North' : compass.source ? ' · Magnetik' : ''}
            </Text>
            {compass.needsCalibration && (
              <Text style={styles.calib}>Akurasi rendah — kalibrasi dengan gerakan angka 8.</Text>
            )}
            {!!compass.error && <Text style={styles.calib}>{compass.error}</Text>}
          </View>
          <Pressable
            onPress={takePhoto}
            disabled={busy}
            style={({ pressed }) => [styles.shutter, pressed && { transform: [{ scale: 0.92 }] }]}
          >
            <View style={styles.shutterInner} />
          </Pressable>
        </View>
      </View>

      {/* Pengaturan watermark */}
      <Modal visible={settingsOpen} transparent animationType="slide" onRequestClose={() => setSettingsOpen(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Pengaturan Watermark</Text>
            <Text style={styles.label}>TEKS WATERMARK KUSTOM</Text>
            <TextInput
              value={store.cameraSettings.customText}
              onChangeText={(v) => void store.updateCameraSettings({ customText: v })}
              style={styles.input}
            />
            {(
              [
                ['showCompass', 'Tampilkan Kompas'],
                ['showLogo', 'Tampilkan Logo'],
                ['showCoordinates', 'Tampilkan Koordinat'],
              ] as const
            ).map(([key, label]) => (
              <View key={key} style={styles.switchRow}>
                <Text style={styles.switchLabel}>{label}</Text>
                <Switch
                  value={store.cameraSettings[key]}
                  onValueChange={(v) => void store.updateCameraSettings({ [key]: v })}
                  trackColor={{ true: colors.forest600 }}
                />
              </View>
            ))}
            <Text style={styles.label}>FORMAT KOORDINAT (6 PILIHAN)</Text>
            <View style={styles.formatGrid}>
              {COORD_FORMATS.map((f) => {
                const active = store.cameraSettings.coordFormat === f;
                return (
                  <Pressable
                    key={f}
                    onPress={() => void store.updateCameraSettings({ coordFormat: f })}
                    style={[styles.formatChip, active && styles.formatChipActive]}
                  >
                    <Text style={[styles.formatText, active && { color: colors.white }]}>{f}</Text>
                  </Pressable>
                );
              })}
            </View>
            <PrimaryButton label="Terapkan" onPress={() => setSettingsOpen(false)} />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.slate950 },
  center: { alignItems: 'center', justifyContent: 'center', padding: 28, gap: 12 },
  permTitle: { color: colors.white, fontSize: 17, fontWeight: '900' },
  permSub: { color: colors.slate300, fontSize: 12, textAlign: 'center', lineHeight: 18 },
  topBar: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 14, paddingVertical: 10, backgroundColor: 'rgba(0,0,0,0.6)',
  },
  topTitle: { color: colors.white, fontSize: 13, fontWeight: '800' },
  topBtn: {
    backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: 12,
    paddingHorizontal: 12, paddingVertical: 8, minWidth: 44, alignItems: 'center',
  },
  topBtnText: { color: colors.white, fontSize: 12, fontWeight: '800' },
  viewfinder: {
    flex: 1, marginHorizontal: 12, marginVertical: 8, borderRadius: 20,
    overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255,255,255,0.16)',
    backgroundColor: colors.slate900,
  },
  bottomPanel: { paddingHorizontal: 16, paddingTop: 6, paddingBottom: 22, gap: 12, backgroundColor: 'rgba(0,0,0,0.8)' },
  compassRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  compassInfo: { color: colors.white, fontSize: 13, fontWeight: '800' },
  calib: { color: '#FCD34D', fontSize: 11, marginTop: 3 },
  shutter: {
    width: 68, height: 68, borderRadius: 34, borderWidth: 4, borderColor: colors.white,
    padding: 4, alignItems: 'center', justifyContent: 'center',
  },
  shutterInner: { flex: 1, alignSelf: 'stretch', borderRadius: 999, backgroundColor: colors.white },
  previewActions: { flexDirection: 'row', gap: 12, padding: 16, paddingBottom: 26 },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(15,23,42,0.6)', justifyContent: 'flex-end', padding: 14 },
  modalCard: { backgroundColor: colors.white, borderRadius: 24, padding: 20, gap: 12 },
  modalTitle: { fontSize: 15, fontWeight: '900', color: colors.slate900 },
  label: { fontSize: 10, fontWeight: '900', letterSpacing: 0.6, color: colors.slate500 },
  input: {
    backgroundColor: colors.slate50, borderWidth: 1, borderColor: colors.slate200,
    borderRadius: 14, paddingHorizontal: 12, paddingVertical: 10, fontSize: 13, color: colors.slate900,
  },
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  switchLabel: { fontSize: 13, fontWeight: '700', color: colors.slate800 },
  formatGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  formatChip: {
    width: '31%', borderRadius: 12, paddingVertical: 9, alignItems: 'center',
    backgroundColor: colors.slate50, borderWidth: 1, borderColor: colors.slate200,
  },
  formatChipActive: { backgroundColor: colors.forest700, borderColor: colors.forest700 },
  formatText: { fontSize: 12, fontWeight: '800', color: colors.slate700 },
});
