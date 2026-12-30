import React from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native';

import { colors, radius } from '../lib/theme';

/** Header hijau khas desain awal dengan tombol kembali opsional. */
export function AppHeader({
  title,
  subtitle,
  onBack,
  right,
}: {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  right?: React.ReactNode;
}) {
  return (
    <View style={styles.header}>
      {onBack ? (
        <Pressable onPress={onBack} style={styles.backBtn} hitSlop={8}>
          <Text style={styles.backText}>‹</Text>
        </Pressable>
      ) : null}
      <View style={{ flex: 1, minWidth: 0 }}>
        {!!subtitle && <Text style={styles.headerSub}>{subtitle}</Text>}
        <Text style={styles.headerTitle} numberOfLines={1}>
          {title}
        </Text>
      </View>
      {right}
    </View>
  );
}

export function PrimaryButton({
  label,
  onPress,
  disabled,
  loading,
  color = colors.forest700,
  textColor = colors.white,
  style,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  color?: string;
  textColor?: string;
  style?: ViewStyle;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.primaryBtn,
        { backgroundColor: disabled ? colors.slate300 : color, opacity: pressed ? 0.85 : 1 },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={textColor} />
      ) : (
        <Text style={[styles.primaryBtnText, { color: textColor }]}>{label}</Text>
      )}
    </Pressable>
  );
}

export function Badge({ label, bg, fg }: { label: string; bg: string; fg: string }) {
  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <Text style={[styles.badgeText, { color: fg }]}>{label}</Text>
    </View>
  );
}

export function SyncBadge({ isSync }: { isSync: 0 | 1 }) {
  return isSync === 1 ? (
    <Badge label="✓ Synced" bg="#DCFCE7" fg={colors.forest700} />
  ) : (
    <Badge label="⏳ Draft" bg={colors.amber100} fg={colors.amber800} />
  );
}

/** Thumbnail foto tanaman; placeholder hijau bila foto belum ada (data seed). */
export function TanamanThumb({
  uri,
  size = 56,
  label,
}: {
  uri: string | null;
  size?: number;
  label?: string;
}) {
  if (uri) {
    return (
      <Image
        source={{ uri }}
        style={{ width: size, height: size, borderRadius: 14, backgroundColor: colors.slate100 }}
        resizeMode="cover"
      />
    );
  }
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: 14,
        backgroundColor: '#BBF7D0',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Text style={{ fontSize: size * 0.42 }}>🌱</Text>
      {!!label && <Text style={styles.thumbLabel}>{label}</Text>}
    </View>
  );
}

export function EmptyState({ icon, title, subtitle }: { icon: string; title: string; subtitle?: string }) {
  return (
    <View style={styles.empty}>
      <Text style={{ fontSize: 36 }}>{icon}</Text>
      <Text style={styles.emptyTitle}>{title}</Text>
      {!!subtitle && <Text style={styles.emptySub}>{subtitle}</Text>}
    </View>
  );
}

export function SegmentedTabs<T extends string>({
  options,
  value,
  onChange,
  dark = true,
}: {
  options: { key: T; label: string }[];
  value: T;
  onChange: (key: T) => void;
  dark?: boolean;
}) {
  return (
    <View style={[styles.tabs, { backgroundColor: dark ? 'rgba(9,41,22,0.55)' : colors.slate100 }]}>
      {options.map((opt) => {
        const active = opt.key === value;
        return (
          <Pressable
            key={opt.key}
            onPress={() => onChange(opt.key)}
            style={[
              styles.tab,
              active && { backgroundColor: dark ? colors.white : colors.forest700 },
            ]}
          >
            <Text
              style={[
                styles.tabText,
                { color: active ? (dark ? colors.forest800 : colors.white) : dark ? '#A7F3D0' : colors.slate600 },
              ]}
            >
              {opt.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: colors.forest700,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  backBtn: {
    width: 34,
    height: 34,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backText: { color: colors.white, fontSize: 24, fontWeight: '700', marginTop: -3 },
  headerSub: { color: '#A7F3D0', fontSize: 10, fontWeight: '700' },
  headerTitle: { color: colors.white, fontSize: 15, fontWeight: '800' },
  primaryBtn: {
    borderRadius: radius.lg,
    paddingVertical: 14,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: { color: colors.white, fontSize: 13, fontWeight: '800' },
  badge: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3, alignSelf: 'flex-start' },
  badgeText: { fontSize: 10, fontWeight: '800' },
  thumbLabel: { fontSize: 8, fontWeight: '700', color: colors.forest700 },
  empty: { alignItems: 'center', paddingVertical: 44, gap: 6, paddingHorizontal: 24 },
  emptyTitle: { fontSize: 14, fontWeight: '800', color: colors.slate700, textAlign: 'center' },
  emptySub: { fontSize: 12, color: colors.slate400, textAlign: 'center' },
  tabs: { flexDirection: 'row', borderRadius: 14, padding: 4, gap: 4 },
  tab: { flex: 1, borderRadius: 10, paddingVertical: 8, alignItems: 'center' },
  tabText: { fontSize: 11, fontWeight: '800' },
});
