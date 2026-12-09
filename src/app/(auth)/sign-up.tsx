/** Create-account screen with client-side validation (server errors are translated too). */
import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText, Button, Field } from '@/components/ui';
import { spacing } from '@/constants/theme';
import { useAuth } from '@/context/auth';
import { useColors } from '@/context/settings';
import { friendlyError } from '@/data/errors';
import { isValidPhone } from '@/lib/device';

type Errors = Partial<Record<'name' | 'email' | 'phone' | 'password' | 'confirm' | 'form', string>>;

export default function SignUp() {
  const c = useColors();
  const { signUp } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', phone: '', city: '', password: '', confirm: '' });
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof form) => (v: string) => setForm((f) => ({ ...f, [k]: v }));

  function validate(): Errors {
    const e: Errors = {};
    if (form.name.trim().length < 2) e.name = 'Enter your full name.';
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) e.email = 'Enter a valid email.';
    if (!isValidPhone(form.phone)) e.phone = 'Use international format, e.g. +961 71 234 567.';
    if (form.password.length < 6) e.password = 'At least 6 characters.';
    if (form.confirm !== form.password) e.confirm = 'Passwords do not match.';
    return e;
  }

  async function submit() {
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;
    setBusy(true);
    try {
      await signUp({ ...form, phone: form.phone.replace(/[\s-]/g, '') });
    } catch (err) {
      setErrors({ form: friendlyError(err) });
    } finally {
      setBusy(false);
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.background }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <AppText variant="title">Create your account</AppText>
          <AppText muted>Your phone number is shown to members so they can reach you on WhatsApp.</AppText>
          <Field label="Full name" icon="person-outline" value={form.name} onChangeText={set('name')} error={errors.name} autoComplete="name" />
          <Field label="Email" icon="mail-outline" value={form.email} onChangeText={set('email')} error={errors.email} autoCapitalize="none" keyboardType="email-address" />
          <Field label="WhatsApp number" icon="call-outline" value={form.phone} onChangeText={set('phone')} error={errors.phone} keyboardType="phone-pad" placeholder="+961 71 234 567" />
          <Field label="City (optional)" icon="location-outline" value={form.city} onChangeText={set('city')} placeholder="Jounieh" />
          <Field label="Password" icon="lock-closed-outline" value={form.password} onChangeText={set('password')} error={errors.password} secureTextEntry />
          <Field label="Confirm password" icon="lock-closed-outline" value={form.confirm} onChangeText={set('confirm')} error={errors.confirm} secureTextEntry />
          {errors.form && <AppText color={c.accent}>{errors.form}</AppText>}
          <Button title="Create account" icon="person-add-outline" onPress={submit} loading={busy} />
          <Button title="I already have an account" variant="ghost" onPress={() => router.back()} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { padding: spacing.xl, gap: spacing.lg },
});
