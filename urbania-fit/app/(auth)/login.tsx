import { Link } from 'expo-router';
import React, { useState } from 'react';
import { Text, View } from 'react-native';

import { BackButton, Button, ScreenContainer, TextField } from '@/components/ui';
import { navigateAfterAuth } from '@/features/setup/usePostAuthNavigation';
import { strings } from '@/i18n/es';
import { useAuthStore } from '@/stores/authStore';
import { useTheme } from '@/theme';

export default function LoginScreen() {
  const { palette, spacing, typography } = useTheme();
  const login = useAuthStore((s) => s.login);
  const signInWithGoogle = useAuthStore((s) => s.signInWithGoogle);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  async function onGoogle() {
    setError(null);
    setGoogleLoading(true);
    try {
      const userId = await signInWithGoogle();
      // null = redirect web en curso o el usuario canceló: no navegar.
      if (userId) await navigateAfterAuth(userId);
    } catch (e) {
      setError((e as Error).message ?? strings.common.genericError);
    } finally {
      setGoogleLoading(false);
    }
  }

  async function onSubmit() {
    setError(null);
    setLoading(true);
    try {
      await login({ email, password });
      const userId = useAuthStore.getState().userId;
      if (userId) await navigateAfterAuth(userId);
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
          {strings.auth.loginTitle}
        </Text>
        <Text style={[typography.body, { color: palette.textSecondary }]}>{strings.auth.loginSubtitle}</Text>
      </View>

      <View style={{ marginTop: spacing.xl, gap: spacing.lg }}>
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
          autoComplete="password"
        />

        {error ? <Text style={{ color: palette.danger }}>{error}</Text> : null}

        <Link href="/(auth)/forgot-password" style={{ alignSelf: 'flex-end' }}>
          <Text style={[typography.bodyStrong, { color: palette.highlight }]}>{strings.auth.forgotPassword}</Text>
        </Link>

        <Button label={strings.auth.logIn} onPress={onSubmit} loading={loading} />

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
        <Text style={[typography.body, { color: palette.textSecondary }]}>{strings.auth.noAccount}</Text>
        <Link href="/(auth)/sign-up">
          <Text style={[typography.bodyStrong, { color: palette.highlight }]}>{strings.auth.signUpLink}</Text>
        </Link>
      </View>
    </ScreenContainer>
  );
}
