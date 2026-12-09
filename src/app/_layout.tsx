/**
 * Root layout: global providers + the navigation stack.
 *
 * Stack.Protected is the "AuthGate": signed-out users can only reach the (auth)
 * group, signed-in users only the app. Signing in or out re-renders this layout
 * and Expo Router moves the user automatically.
 */
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { SetupNeeded } from '@/components/setup-needed';
import { isFirebaseConfigured } from '@/config/firebase-config';
import { AuthProvider, useAuth } from '@/context/auth';
import { SavedProvider } from '@/context/saved';
import { SettingsProvider, useSettings } from '@/context/settings';

SplashScreen.preventAutoHideAsync();

function RootNavigator() {
  const { user, initializing } = useAuth();
  const { ready, colors, isDark } = useSettings();

  useEffect(() => {
    if (!initializing && ready) SplashScreen.hideAsync();
  }, [initializing, ready]);

  if (initializing || !ready) return null;

  const base = isDark ? DarkTheme : DefaultTheme;
  const navTheme = {
    ...base,
    colors: { ...base.colors, primary: colors.primary, background: colors.background, card: colors.card, text: colors.text, border: colors.border },
  };

  return (
    <ThemeProvider value={navTheme}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerTintColor: colors.primary, headerTitleStyle: { color: colors.text }, contentStyle: { backgroundColor: colors.background } }}>
        <Stack.Protected guard={!!user}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="listing/[id]" options={{ title: 'Listing' }} />
          <Stack.Screen name="listing/edit/[id]" options={{ title: 'Edit listing' }} />
          <Stack.Screen name="user/[id]" options={{ title: 'Member' }} />
          <Stack.Screen name="review/[requestId]" options={{ title: 'Leave a review', presentation: 'modal' }} />
        </Stack.Protected>
        <Stack.Protected guard={!user}>
          <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        </Stack.Protected>
      </Stack>
    </ThemeProvider>
  );
}

export default function RootLayout() {
  if (!isFirebaseConfigured) {
    SplashScreen.hideAsync();
    return <SetupNeeded />;
  }
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SettingsProvider>
        <AuthProvider>
          <SavedProvider>
            <RootNavigator />
          </SavedProvider>
        </AuthProvider>
      </SettingsProvider>
    </GestureHandlerRootView>
  );
}
