/** Sign-in screen. */
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText, Button, Field } from '@/components/ui';
import { spacing } from '@/constants/theme';
import { useAuth } from '@/context/auth';
import { useColors } from '@/context/settings';
import { friendlyError } from '@/data/errors';

export default function SignIn() {
  const c = useColors();
  const { signIn, resetPassword } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit() {
    setError(null);
    if (!email || !password) return setError('Enter your email and password.');
    setBusy(true);
    try {
      await signIn(email, password); // the auth guard navigates on success
    } catch (e) {
      setError(friendlyError(e));
    } finally {
      setBusy(false);
    }
  }

  async function forgot() {
    if (!email) return setError('Type your email above first.');
    try {
      await resetPassword(email);
      Alert.alert('Check your inbox', 'If an account exists, a reset link has been sent.');
    } catch (e) {
      setError(friendlyError(e));
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.background }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <View style={styles.brand}>
            <View style={[styles.logo, { backgroundColor: c.accent }]}>
              <AppText variant="title" color="#fff">CS</AppText>
            </View>
            <AppText variant="title">
              Community<AppText variant="title" color={c.primary}>Share</AppText>
            </AppText>
            <AppText muted style={{ textAlign: 'center' }}>
              Borrow, lend, rent and offer things and services to people near you.
            </AppText>
          </View>

          <Field label="Email" icon="mail-outline" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" autoComplete="email" placeholder="you@example.com" />
          <Field label="Password" icon="lock-closed-outline" value={password} onChangeText={setPassword} secureTextEntry autoComplete="password" placeholder="••••••••" onSubmitEditing={submit} />
          {error && <AppText color={c.accent}>{error}</AppText>}

          <Button title="Sign in" icon="log-in-outline" onPress={submit} loading={busy} />
          <Button title="Forgot password?" variant="ghost" onPress={forgot} />

          <View style={styles.footer}>
            <AppText muted>New here?</AppText>
            <Button title="Create an account" variant="outline" onPress={() => router.push('/sign-up')} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { padding: spacing.xl, gap: spacing.lg, flexGrow: 1, justifyContent: 'center' },
  brand: { alignItems: 'center', gap: spacing.sm, marginBottom: spacing.lg },
  logo: { width: 72, height: 72, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  footer: { gap: spacing.sm, marginTop: spacing.lg, alignItems: 'stretch' },
});
