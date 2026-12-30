import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, G, Line, Polygon, Text as SvgText } from 'react-native-svg';

import { directionLabel } from '../helper/compass';
import { colors } from '../lib/theme';

interface Props {
  /** Heading 0..359, null bila belum ada bacaan sensor. */
  heading: number | null;
  size?: number;
  dark?: boolean;
  showLabel?: boolean;
}

/**
 * Dial kompas: piringan mata angin berputar berlawanan heading sehingga
 * huruf U selalu menunjuk utara sebenarnya, jarum merah tetap ke atas
 * (arah hadap kamera/HP).
 */
export function CompassDial({ heading, size = 92, dark = true, showLabel = true }: Props) {
  const h = heading ?? 0;
  const cx = 50;
  const cy = 50;
  const ticks = Array.from({ length: 24 }, (_, i) => i * 15);
  const cardinals: { label: string; angle: number; color: string }[] = [
    { label: 'U', angle: 0, color: colors.red500 },
    { label: 'T', angle: 90, color: dark ? colors.white : colors.slate800 },
    { label: 'S', angle: 180, color: dark ? colors.white : colors.slate800 },
    { label: 'B', angle: 270, color: dark ? colors.white : colors.slate800 },
  ];

  return (
    <View style={[styles.wrap, { width: size }]}>
      <Svg width={size} height={size} viewBox="0 0 100 100">
        <Circle
          cx={cx}
          cy={cy}
          r={48}
          fill={dark ? 'rgba(2,6,23,0.62)' : colors.white}
          stroke={dark ? 'rgba(52,211,153,0.65)' : colors.slate300}
          strokeWidth={1.4}
        />
        {/* Piringan berputar -heading */}
        <G transform={`rotate(${-h} ${cx} ${cy})`}>
          {ticks.map((a) => {
            const rad = ((a - 90) * Math.PI) / 180;
            const major = a % 90 === 0;
            const r1 = major ? 38 : 42;
            return (
              <Line
                key={a}
                x1={cx + r1 * Math.cos(rad)}
                y1={cy + r1 * Math.sin(rad)}
                x2={cx + 46 * Math.cos(rad)}
                y2={cy + 46 * Math.sin(rad)}
                stroke={a === 0 ? colors.red500 : dark ? 'rgba(255,255,255,0.55)' : colors.slate400}
                strokeWidth={major ? 1.8 : 1}
              />
            );
          })}
          {cardinals.map(({ label, angle, color }) => {
            const rad = ((angle - 90) * Math.PI) / 180;
            return (
              <SvgText
                key={label}
                x={cx + 30 * Math.cos(rad)}
                y={cy + 30 * Math.sin(rad) + 4}
                fontSize={11}
                fontWeight="800"
                fill={color}
                textAnchor="middle"
                transform={`rotate(${h} ${cx + 30 * Math.cos(rad)} ${cy + 30 * Math.sin(rad)})`}
              >
                {label}
              </SvgText>
            );
          })}
        </G>
        {/* Jarum arah hadap (tetap ke atas) */}
        <Polygon points="50,16 55,50 50,44 45,50" fill={colors.red500} />
        <Polygon points="50,84 55,50 50,56 45,50" fill={dark ? colors.white : colors.slate500} />
        <Circle cx={cx} cy={cy} r={4} fill={dark ? colors.white : colors.slate800} />
      </Svg>
      {showLabel && (
        <Text style={[styles.label, { color: dark ? '#6EE7B7' : colors.forest700 }]}>
          {heading == null ? '--°' : `${Math.round(h)}° ${directionLabel(h)}`}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center' },
  label: { marginTop: 2, fontSize: 12, fontWeight: '800', fontVariant: ['tabular-nums'] },
});
