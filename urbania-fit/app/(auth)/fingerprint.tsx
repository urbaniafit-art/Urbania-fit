import * as LocalAuthentication from 'expo-local-authentication';
import * as SecureStore from 'expo-secure-store';
import React, { useEffect, useState } from 'react';
import { Text, View } from 'react-native';

import { Button, ScreenContainer } from '@/components/ui';
import { navigateAfterAuth } from '@/features/setup/usePostAuthNavigation';
import { strings } from '@/i18n/es';
import { useAuthStore } from '@/stores/authStore';
import { useTheme } from '@/theme';

const BIOMETRIC_ENABLED_KEY = 'urbania_fit_biometric_enabled';

export default function FingerprintScreen() {
  const { palette, spacing, typography } = useTheme();
  const [supported, setSupported] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    (async () => {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      const isEnrolled = await LocalAuthentication.isEnrolledAsync();
      setSupported(hasHardware && isEnrolled);
    })();
  }, []);

  async function proceed() {
    const userId = useAuthStore.getState().userId;
    if (userId) await navigateAfterAuth(userId);
  }

  async function enableFingerprint() {
    setLoading(true);
    try {
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: strings.auth.fingerprintTitle,
      });
      if (result.success) {
        await SecureStore.setItemAsync(BIOMETRIC_ENABLED_KEY, '1');
      }
    } finally {
      setLoading(false);
      await proceed();
    }
  }

  return (
    <ScreenContainer scroll={false}>
      <View style={{ flex: 1, justifyContent: 'center', gap: spacing.lg }}>
        <Text style={[typography.h1, { color: palette.textPrimary, textAlign: 'center' }]}>
          {strings.auth.fingerprintTitle}
        </Text>
        <Text style={[typography.body, { color: palette.textSecondary, textAlign: 'center' }]}>
          {strings.auth.fingerprintBody}
        </Text>

        <View style={{ marginTop: spacing.xl, gap: spacing.md }}>
          {supported ? (
            <Button label={strings.auth.enableFingerprint} onPress={enableFingerprint} loading={loading} />
          ) : null}
          <Button label={strings.auth.fingerprintSkip} variant="ghost" onPress={proceed} />
        </View>
      </View>
    </ScreenContainer>
  );
}
