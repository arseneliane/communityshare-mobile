/**
 * Profile: account details, rating, my listings, appearance (persisted with
 * AsyncStorage), sign out and account deletion.
 */
import Ionicons from '@expo/vector-icons/Ionicons';
import Constants from 'expo-constants';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { averageRating, ReviewsList } from '@/components/reviews-summary';
import { AppText, Avatar, Button, Card, Chip, Field, Stars } from '@/components/ui';
import { spacing } from '@/constants/theme';
import { useAuth, useProfile } from '@/context/auth';
import { useSaved } from '@/context/saved';
import { useColors, useSettings } from '@/context/settings';
import { friendlyError } from '@/data/errors';
import { listingRepository, requestRepository, reviewRepository, userRepository } from '@/data/firestore-repositories';
import type { ExchangeRequest, Listing, Review } from '@/data/models';
import type { ThemePreference } from '@/data/settings-store';
import { isValidPhone } from '@/lib/device';

export default function Profile() {
  const c = useColors();
  const { settings, update } = useSettings();
  const { user, signOut, deleteAccount } = useAuth();
  const me = useProfile();
  const saved = useSaved();
  const [mine, setMine] = useState<Listing[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [requests, setRequests] = useState<ExchangeRequest[]>([]);
  const [phone, setPhone] = useState(me.phone);
  const [editingPhone, setEditingPhone] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => listingRepository.watchListings({ ownerId: me.id }, setMine, () => {}), [me.id]);
  useEffect(() => reviewRepository.watchForUser(me.id, setReviews), [me.id]);
  useEffect(() => requestRepository.watchMine(me.id, setRequests, () => {}), [me.id]);

  async function savePhone() {
    const clean = phone.replace(/[\s-]/g, '');
    if (!isValidPhone(clean)) return Alert.alert('Invalid number', 'Use international format, e.g. +96171234567.');
    setBusy(true);
    try {
      await userRepository.updatePhone(me.id, clean);
      setEditingPhone(false);
    } catch (e) {
      Alert.alert('Could not update', friendlyError(e));
    } finally {
      setBusy(false);
    }
  }

  async function confirmDelete() {
    const active = requests.filter((r) => r.status === 'accepted');
    if (active.length) return Alert.alert('Finish your exchanges first', `You have ${active.length} accepted exchange(s). Complete them before deleting your account.`);
    setBusy(true);
    try {
      await deleteAccount(password);
    } catch (e) {
      Alert.alert('Could not delete account', friendlyError(e));
    } finally {
      setBusy(false);
    }
  }

  const themes: { key: ThemePreference; label: string }[] = [
    { key: 'system', label: 'System' },
    { key: 'light', label: 'Light' },
    { key: 'dark', label: 'Dark' },
  ];
  const avg = averageRating(reviews);
  const completed = requests.filter((r) => r.status === 'completed').length;

  return (
    <ScrollView style={{ backgroundColor: c.background }} contentContainerStyle={styles.container}>
      <Card style={{ alignItems: 'center', gap: spacing.sm }}>
        <Avatar name={me.name} size={76} />
        <AppText variant="title">{me.name}</AppText>
        <AppText muted>{user?.email}{me.city ? ` · ${me.city}` : ''}</AppText>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Stars value={avg} />
          <AppText variant="small" muted>{reviews.length ? `${avg.toFixed(1)} (${reviews.length})` : 'No reviews yet'}</AppText>
        </View>
        <View style={styles.stats}>
          <Stat n={mine.length} label="Listings" />
          <Stat n={completed} label="Exchanges" />
          <Stat n={saved.items.length} label="Saved" />
        </View>
      </Card>

      <Card style={{ gap: spacing.sm }}>
        <AppText variant="label">WhatsApp number</AppText>
        {editingPhone ? (
          <>
            <Field value={phone} onChangeText={setPhone} keyboardType="phone-pad" icon="call-outline" />
            <AppText variant="small" muted>Your number is also updated on all your listings.</AppText>
            <View style={{ flexDirection: 'row', gap: spacing.sm }}>
              <Button title="Save" onPress={savePhone} loading={busy} style={{ flex: 1 }} />
              <Button title="Cancel" variant="outline" onPress={() => setEditingPhone(false)} style={{ flex: 1 }} />
            </View>
          </>
        ) : (
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <AppText>{me.phone || 'Not set'}</AppText>
            <Pressable onPress={() => {
                setPhone(me.phone);
                setEditingPhone(true);
              }} hitSlop={8}>
              <Ionicons name="create-outline" size={22} color={c.primary} />
            </Pressable>
          </View>
        )}
      </Card>

      <Card style={{ gap: spacing.sm }}>
        <AppText variant="label">Appearance</AppText>
        <View style={{ flexDirection: 'row', gap: spacing.sm }}>
          {themes.map((t) => (
            <Chip key={t.key} label={t.label} selected={settings.theme === t.key} onPress={() => update({ theme: t.key })} />
          ))}
        </View>
        <AppText variant="small" muted>Saved on this device and restored next time you open the app.</AppText>
      </Card>

      <AppText variant="h2">My listings</AppText>
      {mine.length ? (
        mine.map((l) => (
          <Pressable key={l.id} onPress={() => router.push({ pathname: '/listing/[id]', params: { id: l.id } })}>
            <Card style={styles.listingRow}>
              <AppText style={{ flex: 1 }} numberOfLines={1}>{l.title}</AppText>
              <AppText variant="small" color={l.status === 'reserved' ? c.warning : c.success}>{l.status}</AppText>
              <Ionicons name="chevron-forward" size={18} color={c.textMuted} />
            </Card>
          </Pressable>
        ))
      ) : (
        <Button title="Post your first listing" icon="add" variant="outline" onPress={() => router.navigate('/post')} />
      )}

      <AppText variant="h2">Reviews about me</AppText>
      <ReviewsList reviews={reviews} />

      <View style={{ gap: spacing.sm, marginTop: spacing.lg }}>
        <Button title="Sign out" icon="log-out-outline" variant="outline" onPress={signOut} />
        {deleting ? (
          <Card style={{ gap: spacing.sm, borderColor: c.accent }}>
            <AppText variant="h2" color={c.accent}>Delete account</AppText>
            <AppText variant="small" muted>Your profile and listings are removed permanently. Enter your password to confirm.</AppText>
            <Field value={password} onChangeText={setPassword} secureTextEntry placeholder="Current password" />
            <View style={{ flexDirection: 'row', gap: spacing.sm }}>
              <Button title="Delete forever" variant="accent" onPress={confirmDelete} loading={busy} disabled={!password} style={{ flex: 1 }} />
              <Button title="Cancel" variant="outline" onPress={() => setDeleting(false)} style={{ flex: 1 }} />
            </View>
          </Card>
        ) : (
          <Button title="Delete account" icon="trash-outline" variant="ghost" onPress={() => setDeleting(true)} />
        )}
      </View>
      <AppText variant="small" muted style={{ textAlign: 'center' }}>
        CommunityShare v{Constants.expoConfig?.version ?? '1.0.0'} · GIN528 Mobile Device Programming
      </AppText>
    </ScrollView>
  );
}

function Stat({ n, label }: { n: number; label: string }) {
  return (
    <View style={{ alignItems: 'center', flex: 1 }}>
      <AppText variant="h2">{n}</AppText>
      <AppText variant="small" muted>{label}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: spacing.lg, gap: spacing.md, paddingBottom: 48 },
  stats: { flexDirection: 'row', marginTop: spacing.sm, alignSelf: 'stretch' },
  listingRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, padding: spacing.md },
});
