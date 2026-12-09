/**
 * Device features through the Expo SDK: camera, photo library, GPS and deep links.
 * Every call asks for permission first and degrades gracefully when refused.
 */
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import * as Linking from 'expo-linking';
import * as Location from 'expo-location';
import { Alert } from 'react-native';

import type { GeoPoint } from '@/data/models';

/** Resize to 800 px and compress, so one photo stays around 50–80 KB inside a Firestore document. */
async function compress(uri: string): Promise<string> {
  const ctx = ImageManipulator.manipulate(uri);
  ctx.resize({ width: 800 });
  const image = await ctx.renderAsync();
  const result = await image.saveAsync({ compress: 0.55, format: SaveFormat.JPEG, base64: true });
  return `data:image/jpeg;base64,${result.base64}`;
}

export async function takePhoto(): Promise<string | null> {
  const perm = await ImagePicker.requestCameraPermissionsAsync();
  if (!perm.granted) {
    Alert.alert('Camera permission needed', 'Allow camera access in Settings to take a photo.');
    return null;
  }
  const res = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.8, allowsEditing: true, aspect: [4, 3] });
  if (res.canceled || !res.assets[0]) return null;
  return compress(res.assets[0].uri);
}

export async function pickPhoto(): Promise<string | null> {
  const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!perm.granted) {
    Alert.alert('Photo access needed', 'Allow photo library access in Settings to choose a photo.');
    return null;
  }
  const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.8, allowsEditing: true, aspect: [4, 3] });
  if (res.canceled || !res.assets[0]) return null;
  return compress(res.assets[0].uri);
}

export async function getCurrentPlace(): Promise<GeoPoint | null> {
  const perm = await Location.requestForegroundPermissionsAsync();
  if (!perm.granted) {
    Alert.alert('Location permission needed', 'You can still type your area by hand.');
    return null;
  }
  const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
  const { latitude, longitude } = pos.coords;
  let label = `${latitude.toFixed(3)}, ${longitude.toFixed(3)}`;
  try {
    const [place] = await Location.reverseGeocodeAsync({ latitude, longitude });
    if (place) label = [place.city ?? place.district ?? place.subregion, place.country].filter(Boolean).join(', ') || label;
  } catch {
    // reverse geocoding can fail offline; coordinates are still useful
  }
  return { latitude, longitude, label };
}

/** Straight-line distance in km (haversine). */
export function distanceKm(a: { latitude: number; longitude: number }, b: { latitude: number; longitude: number }) {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.latitude - a.latitude);
  const dLon = toRad(b.longitude - a.longitude);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.latitude)) * Math.cos(toRad(b.latitude)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Opens WhatsApp with a prepared message. Nothing is sent until the user presses send. */
export async function openWhatsApp(phone: string, message: string) {
  const digits = phone.replace(/[^\d]/g, '');
  const url = `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
  try {
    await Linking.openURL(url);
  } catch {
    Alert.alert('Could not open WhatsApp', 'Make sure WhatsApp is installed.');
  }
}

export function openInMaps(p: GeoPoint) {
  Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${p.latitude},${p.longitude}`);
}

/** International phone format: + followed by 8–15 digits. */
export const isValidPhone = (s: string) => /^\+[1-9]\d{7,14}$/.test(s.replace(/[\s-]/g, ''));
