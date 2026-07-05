import * as Linking from 'expo-linking';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Platform, Text, View } from 'react-native';

import { authService, createSessionFromUrl } from '@/auth';
import { BackButton, Button, ScreenContainer, TextField } from '@/components/ui';
import { navigateAfterAuth } from '@/features/setup/usePostAuthNavigation';
import { strings } from '@/i18n/es';
import { useTheme } from '@/theme';

/**
 * Target del link de recovery del email ("olvidé mi contraseña"). En web la
 * sesión de recovery ya la estableció detectSessionInUrl; en nativo el deep
 * link trae los tokens y hay que pasarlos por createSessionFromUrl.
 */
export default function SetPasswordScreen() {
  const { palette, spacing, typography } = useTheme();
  const router = useRouter();
  const url = Linking.useURL();

  const [sessionReady, setSessionReady] = useState<boolean | null>(null);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function resolveSession() {
      try {
        if (Platform.OS !== 'web' && url) {
          await createSessionFromUrl(url);
        }
        const userId = await authService.getCurrentUserId();
        if (!cancelled) setSessionReady(userId != null);
      } catch {
        if (!cancelled) setSessionReady(false);
      }
    }
    resolveSession();
    return () => {
      cancelled = true;
    };
  }, [url]);

  async function onSubmit() {
    setError(null);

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
      await authService.updatePassword(password);
      const userId = await authService.getCurrentUserId();
      if (userId) {
        await navigateAfterAuth(userId);
      } else {
        router.replace('/(auth)/login');
      }
    } catch (e) {
      setError((e as Error).message ?? strings.common.genericError);
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScreenContainer>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <BackButton onPress={() => router.replace('/(auth)/login')} />
        <Text
          style={[typography.h3, { color: palette.textPrimary, flex: 1, textAlign: 'center', marginRight: 44 }]}
        >
          {strings.auth.setPasswordTitle}
        </Text>
      </View>

      {sessionReady === false ? (
        <View style={{ marginTop: spacing.xxl, gap: spacing.lg }}>
          <Text style={[typography.body, { color: palette.danger }]}>{strings.auth.recoveryLinkInvalid}</Text>
          <Button label={strings.auth.logIn} onPress={() => router.replace('/(auth)/login')} />
        </View>
      ) : (
        <View style={{ marginTop: spacing.xl, gap: spacing.lg }}>
          <TextField label={strings.auth.newPassword} value={password} onChangeText={setPassword} secureTextEntry />
          <TextField
            label={strings.auth.confirmPassword}
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry
            error={error === strings.auth.passwordsDontMatch ? error : undefined}
          />
          {error && error !== strings.auth.passwordsDontMatch ? (
            <Text style={{ color: palette.danger }}>{error}</Text>
          ) : null}
          <Button
            label={strings.auth.setPasswordAction}
            onPress={onSubmit}
            loading={loading}
            disabled={sessionReady !== true}
          />
        </View>
      )}
    </ScreenContainer>
  );
}
