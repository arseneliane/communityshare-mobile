import { View } from 'react-native';

import { spacing } from '@/constants/theme';
import type { Review } from '@/data/models';
import { AppText, Card, Stars } from './ui';

export function averageRating(reviews: Review[]) {
  return reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;
}

export function ReviewsList({ reviews }: { reviews: Review[] }) {
  if (!reviews.length) return <AppText muted>No reviews yet.</AppText>;
  return (
    <View style={{ gap: spacing.sm }}>
      {reviews.map((r) => (
        <Card key={r.id} style={{ gap: 4, padding: spacing.md }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <AppText variant="h2" style={{ fontSize: 15 }}>{r.fromName}</AppText>
            <Stars value={r.rating} size={14} />
          </View>
          <AppText variant="small" muted>{r.listingTitle} · {new Date(r.createdAt).toLocaleDateString()}</AppText>
          {!!r.comment && <AppText>{r.comment}</AppText>}
        </Card>
      ))}
    </View>
  );
}
