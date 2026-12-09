import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { CATEGORY_ICONS, modeLabel, type Category, type ListingMode } from '@/constants/catalog';
import { radius, spacing } from '@/constants/theme';
import { useColors } from '@/context/settings';
import { AppText, Badge, type IconName } from './ui';

export function priceLabel(mode: string, price: number) {
  if (mode === 'give' || (mode === 'lend' && !price)) return 'Free';
  if (mode === 'rent') return `$${price}/day`;
  return price ? `$${price}` : 'Free';
}

export interface CardData {
  id: string;
  title: string;
  category: string;
  mode: string;
  price: number;
  ownerName: string;
  photo: string | null;
  place?: string | null;
  distance?: number | null;
  reserved?: boolean;
}

/** memo(): FlatList re-renders rows only when their data changes. */
export const ListingCard = memo(function ListingCard({ item }: { item: CardData }) {
  const c = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.push({ pathname: '/listing/[id]', params: { id: item.id } })}
      style={[styles.card, { backgroundColor: c.card, borderColor: c.border }]}>
        {item.photo ? (
          <Image source={{ uri: item.photo }} style={styles.photo} contentFit="cover" transition={150} />
        ) : (
          <View style={[styles.photo, styles.placeholder, { backgroundColor: c.primarySoft }]}>
            <Ionicons name={(CATEGORY_ICONS[item.category as Category] ?? 'cube-outline') as IconName} size={32} color={c.primary} />
          </View>
        )}
        <View style={styles.body}>
          <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>
            <Badge label={modeLabel(item.mode as ListingMode)} tone={item.mode === 'service' ? 'accent' : 'primary'} />
            {item.reserved && <Badge label="Reserved" tone="warning" />}
          </View>
          <AppText variant="h2" numberOfLines={2} style={{ fontSize: 16 }}>{item.title}</AppText>
          <AppText variant="small" muted numberOfLines={1}>
            {item.ownerName}
            {item.place ? ` · ${item.place}` : ''}
            {item.distance != null ? ` · ${item.distance < 1 ? '<1' : item.distance.toFixed(0)} km` : ''}
          </AppText>
          <AppText variant="h2" color={c.accent} style={{ fontSize: 16 }}>{priceLabel(item.mode, item.price)}</AppText>
        </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  card: { flexDirection: 'row', borderRadius: radius.lg, borderWidth: 1, overflow: 'hidden', marginBottom: spacing.md },
  photo: { width: 112, height: 124 },
  placeholder: { alignItems: 'center', justifyContent: 'center' },
  body: { flex: 1, padding: spacing.md, gap: 4, justifyContent: 'center' },
});
