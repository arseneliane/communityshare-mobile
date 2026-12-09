/**
 * My activity: requests I sent and requests for my listings, updated in real time.
 * A "Syncing…" badge appears while a write is still pending on the server
 * (Firestore latency compensation / hasPendingWrites).
 */
import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Alert, SectionList, StyleSheet, View } from 'react-native';

import { AppText, Badge, Banner, Button, Card, Chip, EmptyState, Loading } from '@/components/ui';
import { spacing } from '@/constants/theme';
import { useProfile } from '@/context/auth';
import { useColors } from '@/context/settings';
import { friendlyError } from '@/data/errors';
import { requestRepository } from '@/data/firestore-repositories';
import type { ExchangeRequest, RequestStatus } from '@/data/models';

const TONE: Record<RequestStatus, 'warning' | 'primary' | 'accent' | 'success' | 'muted'> = {
  pending: 'warning',
  accepted: 'primary',
  declined: 'accent',
  completed: 'success',
  cancelled: 'muted',
};

type Filter = 'active' | 'all';

export default function Activity() {
  const c = useColors();
  const me = useProfile();
  const [items, setItems] = useState<ExchangeRequest[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>('active');

  useEffect(() => requestRepository.watchMine(me.id, setItems, (e) => setError(friendlyError(e))), [me.id]);

  const sections = useMemo(() => {
    const list = (items ?? []).filter((r) => filter === 'all' || r.status === 'pending' || r.status === 'accepted' || (r.status === 'completed' && !r.reviewedBy.includes(me.id)));
    return [
      { title: 'Requests for my listings', data: list.filter((r) => r.ownerId === me.id) },
      { title: 'Requests I sent', data: list.filter((r) => r.requesterId === me.id) },
    ];
  }, [items, filter, me.id]);

  async function change(r: ExchangeRequest, status: RequestStatus) {
    try {
      await requestRepository.setStatus(r, status);
    } catch (e) {
      Alert.alert('Could not update', friendlyError(e));
    }
  }

  if (!items && !error) return <Loading />;

  return (
    <SectionList
      style={{ backgroundColor: c.background }}
      contentContainerStyle={{ padding: spacing.lg, gap: spacing.sm, flexGrow: 1 }}
      sections={sections}
      keyExtractor={(r) => r.id}
      stickySectionHeadersEnabled={false}
      ListHeaderComponent={
        <View style={{ gap: spacing.md, marginBottom: spacing.sm }}>
          <View style={{ flexDirection: 'row', gap: spacing.sm }}>
            <Chip label="To do" selected={filter === 'active'} onPress={() => setFilter('active')} />
            <Chip label="History" selected={filter === 'all'} onPress={() => setFilter('all')} />
          </View>
          {error && <Banner icon="alert-circle-outline" text={error} />}
        </View>
      }
      renderSectionHeader={({ section }) => (
        <AppText variant="label" muted style={{ marginTop: spacing.md }}>
          {section.title} ({section.data.length})
        </AppText>
      )}
      renderItem={({ item: r }) => {
        const iAmOwner = r.ownerId === me.id;
        const other = iAmOwner ? r.requesterName : r.ownerName;
        return (
          <Card style={{ gap: spacing.sm }}>
            <View style={styles.top}>
              <AppText variant="h2" style={{ flex: 1, fontSize: 16 }} numberOfLines={1}>{r.listingTitle}</AppText>
              {r.pendingWrite ? <Badge label="Syncing…" tone="muted" /> : <Badge label={r.status} tone={TONE[r.status]} />}
            </View>
            <AppText variant="small" muted>
              {iAmOwner ? `From ${other}` : `To ${other}`} · {new Date(r.updatedAt).toLocaleString()}
            </AppText>
            {!!r.message && <AppText>“{r.message}”</AppText>}

            <View style={styles.actions}>
              {iAmOwner && r.status === 'pending' && (
                <>
                  <Button title="Accept" icon="checkmark" variant="success" onPress={() => change(r, 'accepted')} style={styles.btn} />
                  <Button title="Decline" icon="close" variant="outline" onPress={() => change(r, 'declined')} style={styles.btn} />
                </>
              )}
              {!iAmOwner && r.status === 'pending' && (
                <Button title="Cancel request" variant="outline" onPress={() => change(r, 'cancelled')} style={styles.btn} />
              )}
              {iAmOwner && r.status === 'accepted' && (
                <Button title="Mark completed" icon="flag-outline" variant="success" onPress={() => change(r, 'completed')} style={styles.btn} />
              )}
              {r.status === 'completed' && !r.reviewedBy.includes(me.id) && (
                <Button title={`Review ${other}`} icon="star-outline" variant="accent" onPress={() => router.push({ pathname: '/review/[requestId]', params: { requestId: r.id } })} style={styles.btn} />
              )}
              <Button title="View" variant="ghost" onPress={() => router.push({ pathname: '/listing/[id]', params: { id: r.listingId } })} style={styles.btn} />
            </View>
          </Card>
        );
      }}
      ListEmptyComponent={<EmptyState icon="swap-horizontal" title="No activity yet" message="Requests you send or receive appear here in real time." />}
      renderSectionFooter={({ section }) =>
        section.data.length === 0 ? <AppText variant="small" muted style={{ marginBottom: spacing.sm }}>Nothing here.</AppText> : null
      }
    />
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  btn: { flexGrow: 1, minHeight: 42, paddingVertical: 9 },
});
