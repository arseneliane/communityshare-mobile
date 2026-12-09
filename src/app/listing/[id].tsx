/**
 * Listing detail: photo carousel, owner card, map link, WhatsApp contact,
 * save-offline bookmark and the exchange request flow.
 */
import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Dimensions, FlatList, Pressable, ScrollView, Share, StyleSheet, View } from 'react-native';

import { priceLabel } from '@/components/listing-card';
import { AppText, Avatar, Badge, Button, Card, EmptyState, Field, Loading } from '@/components/ui';
import { CATEGORY_ICONS, modeLabel, type Category } from '@/constants/catalog';
import { spacing } from '@/constants/theme';
import { useProfile } from '@/context/auth';
import { useSaved } from '@/context/saved';
import { useColors } from '@/context/settings';
import { friendlyError } from '@/data/errors';
import { listingRepository, requestRepository } from '@/data/firestore-repositories';
import type { Listing } from '@/data/models';
import { openInMaps, openWhatsApp } from '@/lib/device';
import type { IconName } from '@/components/ui';

const W = Dimensions.get('window').width;

export default function ListingDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const c = useColors();
  const me = useProfile();
  const saved = useSaved();
  const [listing, setListing] = useState<Listing | null | undefined>(undefined);
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [page, setPage] = useState(0);

  useEffect(() => listingRepository.watchListing(id, setListing), [id]);

  if (listing === undefined) return <Loading />;
  if (listing === null)
    return <EmptyState icon="trash-outline" title="Listing not available" message="It may have been removed by its owner." />;

  const mine = listing.ownerId === me.id;
  const isSaved = saved.isSaved(listing.id);

  async function toggleSave() {
    const now = await saved.toggle(listing!);
    if (now) Alert.alert('Saved on this phone', 'You can open it from the Saved tab, even offline.');
  }

  async function sendRequest() {
    setSending(true);
    try {
      await requestRepository.create(listing!, me, message || `Hi ${listing!.ownerName}, I'm interested in "${listing!.title}".`);
      setMessage('');
      Alert.alert('Request sent', 'Follow it in the Activity tab.', [{ text: 'Open Activity', onPress: () => router.navigate('/activity') }, { text: 'OK' }]);
    } catch (e) {
      Alert.alert('Could not send', friendlyError(e));
    } finally {
      setSending(false);
    }
  }

  function confirmDelete() {
    Alert.alert('Delete listing?', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await listingRepository.remove(listing!.id);
            await saved.remove(listing!.id);
            router.back();
          } catch (e) {
            Alert.alert('Could not delete', friendlyError(e));
          }
        },
      },
    ]);
  }

  return (
    <>
      <Stack.Screen
        options={{
          title: listing.title,
          headerRight: () => (
            <View style={{ flexDirection: 'row', gap: 18 }}>
              <Pressable hitSlop={8} onPress={() => Share.share({ message: `${listing.title} on CommunityShare: ${priceLabel(listing.mode, listing.price)}` })}>
                <Ionicons name="share-social-outline" size={22} color={c.primary} />
              </Pressable>
              <Pressable hitSlop={8} onPress={toggleSave} accessibilityLabel={isSaved ? 'Remove from saved' : 'Save offline'}>
                <Ionicons name={isSaved ? 'bookmark' : 'bookmark-outline'} size={22} color={c.accent} />
              </Pressable>
            </View>
          ),
        }}
      />
      <ScrollView style={{ backgroundColor: c.background }} contentContainerStyle={{ paddingBottom: 40 }}>
        {listing.photos.length ? (
          <View>
            <FlatList
              data={listing.photos}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              keyExtractor={(_, i) => String(i)}
              onMomentumScrollEnd={(e) => setPage(Math.round(e.nativeEvent.contentOffset.x / W))}
              renderItem={({ item }) => <Image source={{ uri: item }} style={{ width: W, height: W * 0.75 }} contentFit="cover" />}
            />
            {listing.photos.length > 1 && (
              <View style={styles.dots}>
                {listing.photos.map((_, i) => (
                  <View key={i} style={[styles.dot, { backgroundColor: i === page ? '#fff' : '#fff8' }]} />
                ))}
              </View>
            )}
          </View>
        ) : (
          <View style={[styles.hero, { backgroundColor: c.primarySoft }]}>
            <Ionicons name={(CATEGORY_ICONS[listing.category as Category] ?? 'cube-outline') as IconName} size={64} color={c.primary} />
          </View>
        )}

        <View style={styles.body}>
          <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>
            <Badge label={modeLabel(listing.mode)} tone={listing.mode === 'service' ? 'accent' : 'primary'} />
            <Badge label={listing.category} tone="muted" />
            {listing.status === 'reserved' && <Badge label="Reserved" tone="warning" />}
          </View>
          <AppText variant="title">{listing.title}</AppText>
          <AppText variant="h2" color={c.accent}>{priceLabel(listing.mode, listing.price)}</AppText>
          <AppText>{listing.description}</AppText>
          <AppText variant="small" muted>Posted {new Date(listing.createdAt).toLocaleDateString()}</AppText>

          {listing.location && (
            <Pressable onPress={() => listing.location!.latitude && openInMaps(listing.location!)}>
              <Card style={styles.row}>
                <Ionicons name="location" size={20} color={c.accent} />
                <AppText style={{ flex: 1 }}>{listing.location.label}</AppText>
                {!!listing.location.latitude && <Ionicons name="map-outline" size={20} color={c.primary} />}
              </Card>
            </Pressable>
          )}

          <Pressable onPress={() => router.push({ pathname: '/user/[id]', params: { id: listing.ownerId } })}>
            <Card style={styles.row}>
              <Avatar name={listing.ownerName} />
              <View style={{ flex: 1 }}>
                <AppText variant="h2">{listing.ownerName}</AppText>
                <AppText variant="small" muted>{listing.ownerPhone || 'No phone number'} · see reviews</AppText>
              </View>
              <Ionicons name="chevron-forward" size={20} color={c.textMuted} />
            </Card>
          </Pressable>

          {mine ? (
            <View style={{ gap: spacing.sm }}>
              <Button title="Edit listing" icon="create-outline" onPress={() => router.push({ pathname: '/listing/edit/[id]', params: { id: listing.id } })} />
              <Button title="Delete listing" icon="trash-outline" variant="outline" onPress={confirmDelete} />
            </View>
          ) : (
            <View style={{ gap: spacing.sm }}>
              {!!listing.ownerPhone && (
                <Button
                  title="Contact via WhatsApp"
                  icon="logo-whatsapp"
                  variant="whatsapp"
                  onPress={() => openWhatsApp(listing.ownerPhone, `Hi ${listing.ownerName}, I saw "${listing.title}" on CommunityShare. Is it still available?`)}
                />
              )}
              <Field label="Request an exchange" value={message} onChangeText={setMessage} placeholder="When do you need it? Add a short message…" multiline />
              <Button
                title={listing.status === 'reserved' ? 'Currently reserved' : 'Send request'}
                icon="paper-plane-outline"
                variant="accent"
                onPress={sendRequest}
                loading={sending}
                disabled={listing.status === 'reserved'}
              />
            </View>
          )}
        </View>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  hero: { height: 200, alignItems: 'center', justifyContent: 'center' },
  body: { padding: spacing.lg, gap: spacing.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md },
  dots: { position: 'absolute', bottom: 10, alignSelf: 'center', flexDirection: 'row', gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4 },
});
