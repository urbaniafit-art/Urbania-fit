import { Link, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Text, View } from 'react-native';

import { BackButton, Button, ScreenContainer, TextField } from '@/components/ui';
import { navigateAfterAuth } from '@/features/setup/usePostAuthNavigation';
import { strings } from '@/i18n/es';
import { useAuthStore } from '@/stores/authStore';
import { useTheme } from '@/theme';

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export default function SignUpScreen() {
  const { palette, spacing, typography } = useTheme();
  const router = useRouter();
  const register = useAuthStore((s) => s.register);
  const signInWithGoogle = useAuthStore((s) => s.signInWithGoogle);
  const [googleLoading, setGoogleLoading] = useState(false);

  async function onGoogle() {
    setError(null);
    setGoogleLoading(true);
    try {
      const userId = await signInWithGoogle();
      if (userId) await navigateAfterAuth(userId);
    } catch (e) {
      setError((e as Error).message ?? strings.common.genericError);
    } finally {
      setGoogleLoading(false);
    }
  }
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit() {
    setError(null);

    if (!isValidEmail(email)) {
      setError(strings.auth.invalidEmail);
      return;
    }
    if (password.length < 6) {
      setError(strings.auth.passwordTooShort);
      return;
    }
    if (password !== confirmPassword) {
      setError(strings.auth.passwordsDontMatch);
      return;
    }

    setLoading(true);
    try {
      await register({ email, password, name });
      router.replace('/(auth)/fingerprint');
    } catch (e) {
      setError((e as Error).message ?? strings.common.genericError);
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScreenContainer>
      <BackButton />

      <View style={{ marginTop: spacing.xl, gap: spacing.xs }}>
        <Text style={[typography.h2, { color: palette.textPrimary, fontSize: 32 }]}>
          {strings.auth.signUpTitle}
        </Text>
        <Text style={[typography.body, { color: palette.textSecondary }]}>{strings.auth.signUpSubtitle}</Text>
      </View>

      <View style={{ marginTop: spacing.xl, gap: spacing.lg }}>
        <TextField label={strings.auth.name} value={name} onChangeText={setName} autoComplete="name" />
        <TextField
          label={strings.auth.email}
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          autoComplete="email"
        />
        <TextField
          label={strings.auth.password}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoComplete="password-new"
        />
        <TextField
          label={strings.auth.confirmPassword}
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          secureTextEntry
        />

        {error ? <Text style={{ color: palette.danger }}>{error}</Text> : null}

        <Button label={strings.auth.signUp} onPress={onSubmit} loading={loading} />

        <Text style={[typography.caption, { color: palette.textSecondary, textAlign: 'center' }]}>
          {strings.auth.orSeparator}
        </Text>
        <Button
          label={strings.auth.continueWithGoogle}
          variant="ghost"
          onPress={onGoogle}
          loading={googleLoading}
        />
      </View>

      <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: spacing.xl, gap: spacing.xs }}>
        <Text style={[typography.body, { color: palette.textSecondary }]}>{strings.auth.haveAccount}</Text>
        <Link href="/(auth)/login">
          <Text style={[typography.bodyStrong, { color: palette.highlight }]}>{strings.auth.loginLink}</Text>
        </Link>
      </View>
    </ScreenContainer>
  );
}
