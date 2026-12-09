/** Small reusable UI building blocks. Styles are plain objects (React Native Flexbox). */
import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps, ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';

import { radius, spacing } from '@/constants/theme';
import { useColors } from '@/context/settings';

export type IconName = ComponentProps<typeof Ionicons>['name'];

export function AppText({
  children,
  variant = 'body',
  muted,
  color,
  style,
  numberOfLines,
}: {
  children: ReactNode;
  variant?: 'title' | 'h2' | 'body' | 'small' | 'label';
  muted?: boolean;
  color?: string;
  style?: object;
  numberOfLines?: number;
}) {
  const c = useColors();
  return (
    <Text
      numberOfLines={numberOfLines}
      style={[styles[variant], { color: color ?? (muted ? c.textMuted : c.text) }, style]}>
      {children}
    </Text>
  );
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  icon,
  loading,
  disabled,
  style,
}: {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'accent' | 'outline' | 'ghost' | 'success' | 'whatsapp';
  icon?: IconName;
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const c = useColors();
  const bg = {
    primary: c.primary,
    accent: c.accent,
    success: c.success,
    whatsapp: '#25D366',
    outline: 'transparent',
    ghost: 'transparent',
  }[variant];
  const fg = variant === 'outline' || variant === 'ghost' ? c.primary : '#fff';
  const isDisabled = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: bg, opacity: isDisabled ? 0.5 : pressed ? 0.85 : 1 },
        variant === 'outline' && { borderWidth: 1.5, borderColor: c.primary },
        style,
      ]}>
      {loading ? (
        <ActivityIndicator color={fg} />
      ) : (
        <>
          {icon && <Ionicons name={icon} size={18} color={fg} />}
          <Text style={[styles.buttonText, { color: fg }]}>{title}</Text>
        </>
      )}
    </Pressable>
  );
}

export function Field({
  label,
  error,
  icon,
  ...props
}: TextInputProps & { label?: string; error?: string | null; icon?: IconName }) {
  const c = useColors();
  return (
    <View style={{ gap: 6 }}>
      {label && <AppText variant="label">{label}</AppText>}
      <View
        style={[
          styles.inputWrap,
          { backgroundColor: c.inputBg, borderColor: error ? c.accent : c.border },
        ]}>
        {icon && <Ionicons name={icon} size={18} color={c.textMuted} />}
        <TextInput
          placeholderTextColor={c.textMuted}
          {...props}
          style={[styles.input, { color: c.text }, props.multiline && { minHeight: 90, textAlignVertical: 'top' }]}
        />
      </View>
      {error ? <AppText variant="small" color={c.accent}>{error}</AppText> : null}
    </View>
  );
}

export function Chip({
  label,
  selected,
  onPress,
  icon,
}: {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  icon?: IconName;
}) {
  const c = useColors();
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.chip,
        { backgroundColor: selected ? c.primary : c.card, borderColor: selected ? c.primary : c.border },
      ]}>
      {icon && <Ionicons name={icon} size={14} color={selected ? '#fff' : c.textMuted} />}
      <Text style={{ color: selected ? '#fff' : c.text, fontWeight: '600', fontSize: 13 }}>{label}</Text>
    </Pressable>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const c = useColors();
  return (
    <View style={[styles.card, { backgroundColor: c.card, borderColor: c.border }, style]}>{children}</View>
  );
}

export function Badge({ label, tone = 'primary' }: { label: string; tone?: 'primary' | 'accent' | 'success' | 'warning' | 'muted' }) {
  const c = useColors();
  const map = {
    primary: [c.primarySoft, c.primary],
    accent: [c.accentSoft, c.accent],
    success: [c.success + '22', c.success],
    warning: [c.warning + '22', c.warning],
    muted: [c.border, c.textMuted],
  } as const;
  const [bg, fg] = map[tone];
  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <Text style={{ color: fg, fontSize: 12, fontWeight: '700' }}>{label}</Text>
    </View>
  );
}

export function EmptyState({ icon, title, message, action }: { icon: IconName; title: string; message?: string; action?: ReactNode }) {
  const c = useColors();
  return (
    <View style={styles.empty}>
      <View style={[styles.emptyIcon, { backgroundColor: c.primarySoft }]}>
        <Ionicons name={icon} size={34} color={c.primary} />
      </View>
      <AppText variant="h2" style={{ textAlign: 'center' }}>{title}</AppText>
      {message && <AppText muted style={{ textAlign: 'center' }}>{message}</AppText>}
      {action}
    </View>
  );
}

export function Stars({ value, size = 16, onChange }: { value: number; size?: number; onChange?: (v: number) => void }) {
  const c = useColors();
  return (
    <View style={{ flexDirection: 'row', gap: 2 }}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Pressable key={i} disabled={!onChange} onPress={() => onChange?.(i)} hitSlop={6}>
          <Ionicons
            name={value >= i ? 'star' : value >= i - 0.5 ? 'star-half' : 'star-outline'}
            size={size}
            color={c.warning}
          />
        </Pressable>
      ))}
    </View>
  );
}

export function Avatar({ name, size = 44 }: { name: string; size?: number }) {
  const c = useColors();
  const initials = name
    .split(' ')
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ color: '#fff', fontWeight: '800', fontSize: size * 0.38 }}>{initials || '?'}</Text>
    </View>
  );
}

export function Banner({ icon, text, tone = 'warning' }: { icon: IconName; text: string; tone?: 'warning' | 'primary' }) {
  const c = useColors();
  const fg = tone === 'warning' ? c.warning : c.primary;
  return (
    <View style={[styles.banner, { backgroundColor: fg + '1f' }]}>
      <Ionicons name={icon} size={16} color={fg} />
      <Text style={{ color: fg, fontWeight: '600', flex: 1, fontSize: 13 }}>{text}</Text>
    </View>
  );
}

export function Loading() {
  const c = useColors();
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: c.background }}>
      <ActivityIndicator size="large" color={c.primary} />
    </View>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 26, fontWeight: '800', letterSpacing: -0.3 },
  h2: { fontSize: 18, fontWeight: '700' },
  body: { fontSize: 15, lineHeight: 21 },
  small: { fontSize: 13 },
  label: { fontSize: 13, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.4 },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
    minHeight: 48,
  },
  buttonText: { fontSize: 15, fontWeight: '700' },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
  },
  input: { flex: 1, fontSize: 15, paddingVertical: 12 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  card: { borderRadius: radius.lg, borderWidth: 1, padding: spacing.lg },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: radius.pill, alignSelf: 'flex-start' },
  empty: { alignItems: 'center', gap: spacing.sm, padding: spacing.xxl, marginTop: spacing.xl },
  emptyIcon: { width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center', marginBottom: 6 },
  banner: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 10, borderRadius: radius.md },
});
