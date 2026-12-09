import { ScrollView, Text, View } from 'react-native';

/** Shown only when src/config/firebase-config.ts still contains placeholders. */
export function SetupNeeded() {
  return (
    <ScrollView contentContainerStyle={{ padding: 28, paddingTop: 80, gap: 14 }}>
      <Text style={{ fontSize: 26, fontWeight: '800', color: '#D7263D' }}>CommunityShare</Text>
      <Text style={{ fontSize: 17, fontWeight: '700' }}>Firebase is not configured yet</Text>
      <View style={{ gap: 8 }}>
        <Text>1. Create a project at console.firebase.google.com (free Spark plan).</Text>
        <Text>2. Enable Authentication → Email/Password, and create a Firestore database.</Text>
        <Text>3. Add a Web app and paste its config into src/config/firebase-config.ts.</Text>
        <Text>4. Deploy firestore.rules and firestore.indexes.json (see README).</Text>
      </View>
    </ScrollView>
  );
}
