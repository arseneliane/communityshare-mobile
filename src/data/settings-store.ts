/**
 * Key–value settings with AsyncStorage (React Native's shared_preferences).
 * Only non-sensitive preferences live here, never passwords or tokens.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';

export type ThemePreference = 'system' | 'light' | 'dark';

export interface Settings {
  theme: ThemePreference;
  lastCategory: string | null;
  onboardingDone: boolean;
}

export const DEFAULT_SETTINGS: Settings = {
  theme: 'system',
  lastCategory: null,
  onboardingDone: false,
};

const KEY = 'communityshare.settings.v1';

export async function loadSettings(): Promise<Settings> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    return raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS; // a corrupt value must never crash the app
  }
}

export async function saveSettings(s: Settings) {
  await AsyncStorage.setItem(KEY, JSON.stringify(s));
}
