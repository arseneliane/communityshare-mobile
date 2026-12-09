/** Bottom tab navigator: the five main areas of the app. */
import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router/tabs';
import type { ColorValue } from 'react-native';

import type { IconName } from '@/components/ui';
import { useColors } from '@/context/settings';

function icon(name: IconName) {
  return function TabIcon({ color, size }: { color: ColorValue; size: number }) {
    return <Ionicons name={name} color={color as string} size={size} />;
  };
}

export default function TabsLayout() {
  const c = useColors();
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: c.accent,
        tabBarInactiveTintColor: c.textMuted,
        tabBarStyle: { backgroundColor: c.card, borderTopColor: c.border },
        headerStyle: { backgroundColor: c.card },
        headerTitleStyle: { color: c.text, fontWeight: '800' },
      }}>
      <Tabs.Screen name="index" options={{ title: 'Browse', tabBarIcon: icon('search') }} />
      <Tabs.Screen name="saved" options={{ title: 'Saved', tabBarIcon: icon('bookmark-outline') }} />
      <Tabs.Screen name="post" options={{ title: 'Post', tabBarIcon: icon('add-circle') }} />
      <Tabs.Screen name="activity" options={{ title: 'Activity', tabBarIcon: icon('swap-horizontal') }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile', tabBarIcon: icon('person-circle-outline') }} />
    </Tabs>
  );
}
