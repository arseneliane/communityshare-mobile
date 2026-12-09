/**
 * Browse: live Firestore feed in a virtualised FlatList.
 * - Category filter runs on the server (where + orderBy, composite index).
 * - Text search filters the loaded page on the device.
 * - "Near me" uses GPS to sort by distance.
 * - Pull to refresh and an offline banner when data comes from the local cache.
 */
import { useEffect, useMemo, useState } from 'react';
import { FlatList, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';

import { ListingCard, type CardData } from '@/components/listing-card';
import { Banner, Chip, EmptyState, Field, Loading } from '@/components/ui';
import { CATEGORIES, CATEGORY_ICONS, type Category } from '@/constants/catalog';
import { spacing } from '@/constants/theme';
import { useColors, useSettings } from '@/context/settings';
import { friendlyError } from '@/data/errors';
import { listingRepository } from '@/data/firestore-repositories';
import type { GeoPoint, Listing } from '@/data/models';
import { distanceKm, getCurrentPlace } from '@/lib/device';
import type { IconName } from '@/components/ui';

export default function Browse() {
  const c = useColors();
  const { settings, update } = useSettings();
  const [category, setCategory] = useState<Category | null>((settings.lastCategory as Category) ?? null);
  const [search, setSearch] = useState('');
  const [items, setItems] = useState<Listing[] | null>(null);
  const [offline, setOffline] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [here, setHere] = useState<GeoPoint | null>(null);
  const [locating, setLocating] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  // Subscribe to the query; the cleanup function unsubscribes when the filter changes or the screen unmounts.
  useEffect(() => {
    return listingRepository.watchListings(
      { category },
      (list, fromCache) => {
        setError(null);
        setItems(list);
        setOffline(fromCache);
      },
      (e) => setError(friendlyError(e)),
    );
  }, [category, refreshKey]);

  const selectCategory = (cat: Category | null) => {
    setCategory(cat);
    update({ lastCategory: cat }); // remembered between launches (AsyncStorage)
  };

  async function toggleNearMe() {
    if (here) return setHere(null);
    setLocating(true);
    try {
      setHere(await getCurrentPlace());
    } finally {
      setLocating(false);
    }
  }

  const data: CardData[] = useMemo(() => {
    const q = search.trim().toLowerCase();
    const rows = (items ?? [])
      .filter((l) => !q || l.titleLower.includes(q) || l.description.toLowerCase().includes(q))
      .map((l) => ({
        id: l.id,
        title: l.title,
        category: l.category,
        mode: l.mode,
        price: l.price,
        ownerName: l.ownerName,
        photo: l.photos[0] ?? null,
        place: l.location?.label ?? null,
        reserved: l.status === 'reserved',
        distance: here && l.location ? distanceKm(here, l.location) : null,
      }));
    if (here) rows.sort((a, b) => (a.distance ?? 1e9) - (b.distance ?? 1e9));
    return rows;
  }, [items, search, here]);

  if (items === null && !error) return <Loading />;

  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <View style={styles.header}>
        <Field icon="search" placeholder="Search drills, books, tutoring…" value={search} onChangeText={setSearch} returnKeyType="search" />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          <Chip label={locating ? 'Locating…' : 'Near me'} icon="navigate" selected={!!here} onPress={toggleNearMe} />
          <Chip label="All" selected={!category} onPress={() => selectCategory(null)} />
          {CATEGORIES.map((cat) => (
            <Chip key={cat} label={cat} icon={CATEGORY_ICONS[cat] as IconName} selected={category === cat} onPress={() => selectCategory(cat)} />
          ))}
        </ScrollView>
        {offline && <Banner icon="cloud-offline-outline" text="Offline: showing saved copy. Changes will sync when you reconnect." />}
        {error && <Banner icon="alert-circle-outline" text={error} />}
      </View>
      <FlatList
        data={data}
        keyExtractor={(i) => i.id}
        renderItem={({ item }) => <ListingCard item={item} />}
        contentContainerStyle={{ padding: spacing.lg, paddingTop: 0, flexGrow: 1 }}
        initialNumToRender={8}
        windowSize={7}
        refreshControl={<RefreshControl refreshing={false} onRefresh={() => setRefreshKey((k) => k + 1)} tintColor={c.primary} />}
        ListEmptyComponent={
          <EmptyState
            icon="search-outline"
            title="Nothing here yet"
            message={search ? 'Try another word or category.' : 'Be the first to post something in this category.'}
          />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  header: { padding: spacing.lg, gap: spacing.md },
  chips: { gap: spacing.sm, paddingRight: spacing.lg },
});
