import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, ScrollView } from 'react-native';

import { AppText, Button, Field, Loading, Stars } from '@/components/ui';
import { spacing } from '@/constants/theme';
import { useProfile } from '@/context/auth';
import { useColors } from '@/context/settings';
import { friendlyError } from '@/data/errors';
import { requestRepository, reviewRepository } from '@/data/firestore-repositories';
import type { ExchangeRequest } from '@/data/models';

export default function LeaveReview() {
  const { requestId } = useLocalSearchParams<{ requestId: string }>();
  const c = useColors();
  const me = useProfile();
  const [req, setReq] = useState<ExchangeRequest | null>(null);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    requestRepository.get(requestId).then(setReq);
  }, [requestId]);

  if (!req) return <Loading />;
  const other = req.ownerId === me.id ? req.requesterName : req.ownerName;

  async function submit() {
    if (!rating) return Alert.alert('Pick a rating', 'Tap the stars from 1 to 5.');
    setBusy(true);
    try {
      await reviewRepository.create(req!, me, rating, comment);
      router.back();
    } catch (e) {
      Alert.alert('Could not save review', friendlyError(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <ScrollView style={{ backgroundColor: c.background }} contentContainerStyle={{ padding: spacing.xl, gap: spacing.lg }}>
      <AppText variant="title">How was it with {other}?</AppText>
      <AppText muted>For “{req.listingTitle}”. Each participant can leave one review.</AppText>
      <Stars value={rating} onChange={setRating} size={40} />
      <Field label="Comment" value={comment} onChangeText={setComment} multiline placeholder="On time, item as described…" maxLength={400} />
      <Button title="Publish review" icon="send" variant="accent" onPress={submit} loading={busy} />
    </ScrollView>
  );
}
