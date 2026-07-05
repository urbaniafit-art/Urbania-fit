import { Ionicons } from '@expo/vector-icons';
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
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.lg }}>
        <View
          style={{
            width: 120,
            height: 120,
            borderRadius: 60,
            backgroundColor: palette.surface,
            borderWidth: 1,
            borderColor: palette.border,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Ionicons name="finger-print" size={60} color={palette.highlight} />
        </View>
        <Text style={[typography.h2, { color: palette.textPrimary, fontSize: 28, textAlign: 'center' }]}>
          {strings.auth.fingerprintTitle}
        </Text>
        <Text
          style={[
            typography.body,
            { color: palette.textSecondary, textAlign: 'center', maxWidth: 300 },
          ]}
        >
          {strings.auth.fingerprintBody}
        </Text>
      </View>

      <View style={{ gap: spacing.md }}>
        {supported ? (
          <Button label={strings.auth.enableFingerprint} onPress={enableFingerprint} loading={loading} />
        ) : null}
        <Button label={strings.auth.fingerprintSkip} variant="ghost" onPress={proceed} />
      </View>
    </ScreenContainer>
  );
}
