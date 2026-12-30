import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { formatCoordinates, toDMS, type CoordFormat } from '../helper/coordinate';
import type { CoordinatesState } from '../hooks/useCoordinates';
import { colors } from '../lib/theme';

interface Props {
  coords: CoordinatesState;
  format?: CoordFormat;
  dark?: boolean;
}

/** Kartu koordinat GPS live: desimal, DMS, akurasi, ketinggian. */
export function CoordinateCard({ coords, format = 'basic1', dark = false }: Props) {
  const { latitude, longitude, accuracy, altitude, loading, error } = coords;
  const hasFix = latitude != null && longitude != null;
  const text = dark ? colors.white : colors.slate900;
  const sub = dark ? colors.slate300 : colors.slate500;

  return (
    <View
      style={[
        styles.card,
        dark
          ? { backgroundColor: 'rgba(2,6,23,0.62)', borderColor: 'rgba(255,255,255,0.16)' }
          : { backgroundColor: colors.white, borderColor: colors.slate200 },
      ]}
    >
      <Text style={[styles.title, { color: dark ? '#6EE7B7' : colors.tealBrand }]}>
        📍 KOORDINAT GPS {loading && !hasFix ? '· mencari sinyal…' : ''}
      </Text>
      {hasFix ? (
        <>
          <Text style={[styles.main, { color: text }]}>
            {formatCoordinates(latitude, longitude, accuracy, format)}
          </Text>
          <Text style={[styles.sub, { color: sub }]}>
            {toDMS(latitude, true)}  {toDMS(longitude, false)}
            {altitude != null ? `  ·  Alt ${altitude.toFixed(0)} m` : ''}
          </Text>
          <Text style={[styles.sub, { color: sub }]}>
            Lat {latitude.toFixed(6)} · Lng {longitude.toFixed(6)}
            {accuracy != null ? ` · Akurasi ±${accuracy.toFixed(1)} m` : ''}
          </Text>
        </>
      ) : (
        <Text style={[styles.sub, { color: error ? colors.red500 : sub }]}>
          {error ?? 'Menunggu bacaan GPS pertama…'}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: 16, padding: 12, gap: 2 },
  title: { fontSize: 10, fontWeight: '800', letterSpacing: 0.6 },
  main: { fontSize: 15, fontWeight: '800', fontVariant: ['tabular-nums'] },
  sub: { fontSize: 11, fontVariant: ['tabular-nums'] },
});
