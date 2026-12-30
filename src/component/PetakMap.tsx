import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, G, Path, Polygon, Rect, Text as SvgText } from 'react-native-svg';

import { colors } from '../lib/theme';
import type { Petak, Tanaman } from '../lib/types';

function centroid(points: string): { x: number; y: number } {
  const pairs = points.split(' ').map((p) => p.split(',').map(Number));
  return {
    x: pairs.reduce((a, b) => a + b[0], 0) / pairs.length,
    y: pairs.reduce((a, b) => a + b[1], 0) / pairs.length,
  };
}

/** Peta poligon petak (SVG lokal, viewBox 360x300) seperti peta petak. */
export function PetakMap({
  petaks,
  selectedId,
  zoom = 1,
  onSelect,
  height = 320,
}: {
  petaks: Petak[];
  selectedId?: number;
  zoom?: number;
  onSelect?: (petak: Petak) => void;
  height?: number;
}) {
  return (
    <View style={[styles.wrap, { height }]}>
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 360 300"
        style={{ transform: [{ scale: zoom }] }}
      >
        {/* Sungai dekoratif */}
        <Path
          d="M 10 280 Q 140 200 220 140 T 355 20"
          fill="none"
          stroke="#38BDF8"
          strokeWidth={6}
          strokeLinecap="round"
          opacity={0.4}
        />
        {petaks.map((p) => {
          const selected = p.id === selectedId;
          const c = centroid(p.svgPoints);
          const shortName = p.name.split(' ').slice(0, 2).join(' ');
          return (
            <G key={p.id} onPress={() => onSelect?.(p)}>
              <Polygon
                points={p.svgPoints}
                fill={selected ? colors.forest600 : colors.tealBrand}
                fillOpacity={selected ? 0.45 : 0.22}
                stroke={selected ? colors.forest700 : colors.tealBrand}
                strokeWidth={selected ? 3 : 1.8}
                strokeLinejoin="round"
              />
              <Rect
                x={c.x - 42}
                y={c.y - 11}
                width={84}
                height={22}
                rx={6}
                fill={selected ? colors.forest700 : colors.white}
                opacity={0.92}
              />
              <SvgText
                x={c.x}
                y={c.y + 3}
                fontSize={9}
                fontWeight="700"
                fill={selected ? colors.white : colors.slate900}
                textAnchor="middle"
              >
                {shortName}
              </SvgText>
            </G>
          );
        })}
      </Svg>
    </View>
  );
}

/** Peta satu petak dengan marker tanaman berwarna kondisi (MapTanaman). */
export function TanamanMap({
  petak,
  tanamans,
  dotColor,
  onSelect,
  height = 190,
}: {
  petak: Petak;
  tanamans: Tanaman[];
  dotColor: (t: Tanaman) => string;
  onSelect?: (t: Tanaman) => void;
  height?: number;
}) {
  return (
    <View style={[styles.wrap, { height }]}>
      <Svg width="100%" height="100%" viewBox="0 0 360 280">
        <Polygon
          points={petak.svgPoints}
          fill={colors.forest600}
          fillOpacity={0.18}
          stroke={colors.forest700}
          strokeWidth={2.5}
          strokeLinejoin="round"
        />
        {tanamans.map((t) => (
          <Circle
            key={t.id}
            cx={t.mapX ?? 140}
            cy={t.mapY ?? 110}
            r={9}
            fill={dotColor(t)}
            stroke={colors.white}
            strokeWidth={2.5}
            onPress={() => onSelect?.(t)}
          />
        ))}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: '#E8F0E8',
    overflow: 'hidden',
  },
});
