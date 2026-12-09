/** Public member profile: name, rating, reviews and their listings. */
import { Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, View } from 'react-native';

import { ListingCard } from '@/components/listing-card';
import { averageRating, ReviewsList } from '@/components/reviews-summary';
import { AppText, Avatar, Card, Loading, Stars } from '@/components/ui';
import { spacing } from '@/constants/theme';
import { useColors } from '@/context/settings';
import { listingRepository, reviewRepository, userRepository } from '@/data/firestore-repositories';
import type { Listing, Review, UserProfile } from '@/data/models';

export default function Member() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const c = useColors();
  const [user, setUser] = useState<UserProfile | null | undefined>(undefined);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [listings, setListings] = useState<Listing[]>([]);

  useEffect(() => userRepository.watch(id, setUser), [id]);
  useEffect(() => reviewRepository.watchForUser(id, setReviews), [id]);
  useEffect(() => listingRepository.watchListings({ ownerId: id, max: 20 }, setListings, () => {}), [id]);

  if (user === undefined) return <Loading />;
  const name = user?.name ?? 'Former member';
  const avg = averageRating(reviews);

  return (
    <ScrollView style={{ backgroundColor: c.background }} contentContainerStyle={{ padding: spacing.lg, gap: spacing.md }}>
      <Stack.Screen options={{ title: name }} />
      <Card style={{ alignItems: 'center', gap: spacing.sm }}>
        <Avatar name={name} size={72} />
        <AppText variant="title">{name}</AppText>
        {!!user?.city && <AppText muted>{user.city}</AppText>}
        <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
          <Stars value={avg} />
          <AppText variant="small" muted>{reviews.length ? `${avg.toFixed(1)} · ${reviews.length} review(s)` : 'No reviews yet'}</AppText>
        </View>
      </Card>
      <AppText variant="h2">Listings ({listings.length})</AppText>
      {listings.map((l) => (
        <ListingCard
          key={l.id}
          item={{ id: l.id, title: l.title, category: l.category, mode: l.mode, price: l.price, ownerName: l.ownerName, photo: l.photos[0] ?? null, place: l.location?.label, reserved: l.status === 'reserved' }}
        />
      ))}
      <AppText variant="h2">Reviews</AppText>
      <ReviewsList reviews={reviews} />
    </ScrollView>
  );
}
