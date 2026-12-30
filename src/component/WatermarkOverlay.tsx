import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { directionLabel } from '../helper/compass';
import { formatCoordinates } from '../helper/coordinate';
import { formatWatermarkTime } from '../helper/format';
import type { CameraSettings } from '../lib/types';
import { colors } from '../lib/theme';
import { CompassDial } from './CompassDial';

interface Props {
  settings: CameraSettings;
  latitude: number | null;
  longitude: number | null;
  accuracy: number | null;
  heading: number | null;
  headingSource: string | null;
  now: Date;
  barcode?: string;
}

/**
 * Overlay watermark yang sama untuk preview kamera dan hasil jepretan.
 * Pada hasil jepretan, komponen ini ikut ter-capture (view-shot) sehingga
 * kompas + koordinat terbakar permanen ke file foto.
 */
export function WatermarkOverlay({
  settings,
  latitude,
  longitude,
  accuracy,
  heading,
  headingSource,
  now,
  barcode,
}: Props) {
  return (
    <View style={styles.root} pointerEvents="none">
      <View style={styles.topRow}>
        {settings.showLogo ? (
          <View style={styles.logoChip}>
            <View style={styles.logoDot} />
            <Text style={styles.logoText}>A2N • GEOTAG</Text>
          </View>
        ) : (
          <View />
        )}
        {settings.showCompass && <CompassDial heading={heading} size={84} dark />}
      </View>

      <View style={styles.bottomBar}>
        <Text style={styles.customText}>{settings.customText}</Text>
        {settings.showCoordinates && (
          <Text style={styles.line}>
            {latitude != null && longitude != null
              ? formatCoordinates(latitude, longitude, accuracy, settings.coordFormat)
              : 'Koordinat GPS belum tersedia'}
          </Text>
        )}
        <Text style={styles.line}>
          {heading != null
            ? `Heading: ${Math.round(heading)}° ${directionLabel(heading)}${headingSource === 'true' ? ' (True North)' : ''}`
            : 'Heading: --°'}
          {'  ·  '}
          {formatWatermarkTime(now)}
        </Text>
        {!!barcode && <Text style={styles.barcode}>{barcode}</Text>}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
    justifyContent: 'space-between',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: 12,
  },
  logoChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(0,0,0,0.55)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  logoDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#4ADE80' },
  logoText: { color: colors.white, fontSize: 10, fontWeight: '800', letterSpacing: 0.5 },
  bottomBar: {
    backgroundColor: 'rgba(0,0,0,0.66)',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.12)',
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 1,
  },
  customText: { color: '#6EE7B7', fontSize: 14, fontWeight: '800' },
  line: { color: colors.white, fontSize: 12, fontVariant: ['tabular-nums'] },
  barcode: { color: colors.slate300, fontSize: 11, letterSpacing: 1 },
});
