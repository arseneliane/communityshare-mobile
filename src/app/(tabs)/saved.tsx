/**
 * Saved listings come from the on-device SQLite database, so this tab works
 * with no network at all (airplane mode demo).
 */
import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { FlatList, Pressable, View } from 'react-native';

import { ListingCard } from '@/components/listing-card';
import { AppText, Banner, Button, EmptyState } from '@/components/ui';
import { spacing } from '@/constants/theme';
import { useSaved } from '@/context/saved';
import { useColors } from '@/context/settings';

export default function Saved() {
  const c = useColors();
  const { items, remove } = useSaved();

  return (
    <FlatList
      style={{ backgroundColor: c.background }}
      contentContainerStyle={{ padding: spacing.lg, flexGrow: 1 }}
      data={items}
      keyExtractor={(i) => i.id}
      ListHeaderComponent={
        items.length ? (
          <View style={{ marginBottom: spacing.md }}>
            <Banner icon="phone-portrait-outline" tone="primary" text={`${items.length} saved on this phone (SQLite) · available offline`} />
          </View>
        ) : undefined
      }
      renderItem={({ item }) => (
        <View>
          <ListingCard
            item={{
              id: item.id,
              title: item.title,
              category: item.category,
              mode: item.mode,
              price: item.price,
              ownerName: item.ownerName,
              photo: item.photo,
              place: item.locationLabel,
            }}
          />
          {!!item.note && (
            <AppText variant="small" muted style={{ marginTop: -6, marginBottom: spacing.md, marginLeft: 4 }}>
              📝 {item.note}
            </AppText>
          )}
          <Pressable onPress={() => remove(item.id)} hitSlop={8} style={{ position: 'absolute', right: 10, top: 10 }}>
            <Ionicons name="bookmark" size={22} color={c.accent} />
          </Pressable>
        </View>
      )}
      ListEmptyComponent={
        <EmptyState
          icon="bookmark-outline"
          title="No saved listings"
          message="Tap the bookmark on any listing to keep it here, even offline."
          action={<Button title="Browse listings" onPress={() => router.navigate('/')} />}
        />
      }
    />
  );
}
