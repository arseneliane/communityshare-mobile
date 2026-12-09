/**
 * Shared form for creating and editing a listing.
 * Uses the camera / photo library, GPS and controlled inputs with validation.
 */
import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { AppText, Button, Chip, Field } from '@/components/ui';
import { CATEGORIES, MODES, type Category, type ListingMode } from '@/constants/catalog';
import { radius, spacing } from '@/constants/theme';
import { useColors } from '@/context/settings';
import type { GeoPoint, NewListing } from '@/data/models';
import { getCurrentPlace, pickPhoto, takePhoto } from '@/lib/device';

const MAX_PHOTOS = 3;

export function ListingForm({
  initial,
  submitLabel,
  onSubmit,
}: {
  initial?: Partial<NewListing>;
  submitLabel: string;
  onSubmit: (data: NewListing) => Promise<void>;
}) {
  const c = useColors();
  const [title, setTitle] = useState(initial?.title ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [category, setCategory] = useState<Category | null>(initial?.category ?? null);
  const [mode, setMode] = useState<ListingMode>(initial?.mode ?? 'lend');
  const [price, setPrice] = useState(initial?.price ? String(initial.price) : '');
  const [photos, setPhotos] = useState<string[]>(initial?.photos ?? []);
  const [location, setLocation] = useState<GeoPoint | null>(initial?.location ?? null);
  const [manualPlace, setManualPlace] = useState(initial?.location?.label ?? '');
  const [busy, setBusy] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const needsPrice = mode === 'rent' || mode === 'service';

  async function addPhoto(source: 'camera' | 'library') {
    if (photos.length >= MAX_PHOTOS) return Alert.alert('Limit reached', `Up to ${MAX_PHOTOS} photos per listing.`);
    setBusy('photo');
    try {
      const p = source === 'camera' ? await takePhoto() : await pickPhoto();
      if (p) setPhotos((prev) => [...prev, p]); // immutable update
    } finally {
      setBusy(null);
    }
  }

  async function locate() {
    setBusy('gps');
    try {
      const p = await getCurrentPlace();
      if (p) {
        setLocation(p);
        setManualPlace(p.label);
      }
    } finally {
      setBusy(null);
    }
  }

  async function submit() {
    const e: Record<string, string> = {};
    if (title.trim().length < 3) e.title = 'Give it a clear title (3+ characters).';
    if (title.trim().length > 80) e.title = 'Keep the title under 80 characters.';
    if (description.trim().length < 10) e.description = 'Describe it in a sentence or two.';
    if (!category) e.category = 'Choose a category.';
    const priceNum = price ? Number(price.replace(',', '.')) : 0;
    if (Number.isNaN(priceNum) || priceNum < 0) e.price = 'Enter a valid price.';
    if (needsPrice && !priceNum && mode === 'rent') e.price = 'Set a daily price for rentals.';
    setErrors(e);
    if (Object.keys(e).length) return;

    const loc: GeoPoint | null =
      location && location.label === manualPlace
        ? location
        : manualPlace.trim()
          ? { latitude: location?.latitude ?? 0, longitude: location?.longitude ?? 0, label: manualPlace.trim() }
          : null;

    setBusy('save');
    try {
      await onSubmit({
        title,
        description: description.trim(),
        category: category!,
        mode,
        price: mode === 'give' ? 0 : priceNum,
        photos,
        location: loc,
      });
    } finally {
      setBusy(null);
    }
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={{ backgroundColor: c.background }} contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <AppText variant="label">Photos ({photos.length}/{MAX_PHOTOS})</AppText>
        <ScrollView horizontal contentContainerStyle={{ gap: spacing.sm }} showsHorizontalScrollIndicator={false}>
          {photos.map((p, i) => (
            <View key={i}>
              <Image source={{ uri: p }} style={styles.photo} />
              <Pressable style={styles.remove} onPress={() => setPhotos((prev) => prev.filter((_, j) => j !== i))} hitSlop={8}>
                <Ionicons name="close-circle" size={24} color="#fff" />
              </Pressable>
            </View>
          ))}
          {photos.length < MAX_PHOTOS && (
            <>
              <Pressable style={[styles.photo, styles.add, { borderColor: c.border, backgroundColor: c.card }]} onPress={() => addPhoto('camera')}>
                <Ionicons name="camera-outline" size={26} color={c.primary} />
                <AppText variant="small" muted>Camera</AppText>
              </Pressable>
              <Pressable style={[styles.photo, styles.add, { borderColor: c.border, backgroundColor: c.card }]} onPress={() => addPhoto('library')}>
                <Ionicons name="images-outline" size={26} color={c.primary} />
                <AppText variant="small" muted>Gallery</AppText>
              </Pressable>
            </>
          )}
        </ScrollView>
        {busy === 'photo' && <AppText variant="small" muted>Compressing photo…</AppText>}

        <Field label="Title" value={title} onChangeText={setTitle} error={errors.title} placeholder="Cordless drill with 2 batteries" maxLength={80} />
        <Field label="Description" value={description} onChangeText={setDescription} error={errors.description} multiline placeholder="Condition, what's included, when it's available…" />

        <AppText variant="label">Type</AppText>
        <View style={styles.wrap}>
          {MODES.map((m) => (
            <Chip key={m.key} label={m.label} selected={mode === m.key} onPress={() => setMode(m.key)} />
          ))}
        </View>

        {mode !== 'give' && (
          <Field
            label={mode === 'rent' ? 'Price per day (USD)' : mode === 'service' ? 'Price (USD, 0 = free)' : 'Deposit (optional, USD)'}
            value={price}
            onChangeText={setPrice}
            error={errors.price}
            keyboardType="decimal-pad"
            icon="cash-outline"
            placeholder="0"
          />
        )}

        <AppText variant="label">Category</AppText>
        <View style={styles.wrap}>
          {CATEGORIES.map((cat) => (
            <Chip key={cat} label={cat} selected={category === cat} onPress={() => setCategory(cat)} />
          ))}
        </View>
        {errors.category && <AppText variant="small" color={c.accent}>{errors.category}</AppText>}

        <AppText variant="label">Location</AppText>
        <View style={{ flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start' }}>
          <View style={{ flex: 1 }}>
            <Field icon="location-outline" value={manualPlace} onChangeText={setManualPlace} placeholder="Town or neighbourhood" />
          </View>
          <Button title="" icon="navigate" onPress={locate} loading={busy === 'gps'} style={{ paddingHorizontal: 14 }} />
        </View>

        <Button title={submitLabel} icon="checkmark-circle-outline" variant="accent" onPress={submit} loading={busy === 'save'} style={{ marginTop: spacing.md }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { padding: spacing.lg, gap: spacing.md, paddingBottom: 60 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  photo: { width: 96, height: 96, borderRadius: radius.md },
  add: { borderWidth: 1.5, borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center', gap: 2 },
  remove: { position: 'absolute', top: 2, right: 2, backgroundColor: '#0007', borderRadius: 12 },
});
