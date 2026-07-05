import React, { useState } from 'react';
import { Text, View } from 'react-native';

import { authService } from '@/auth';
import { Button, ScreenContainer, TextField } from '@/components/ui';
import { strings } from '@/i18n/es';
import { useTheme } from '@/theme';

export default function ForgotPasswordScreen() {
  const { palette, spacing, typography } = useTheme();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit() {
    setError(null);
    setLoading(true);
    try {
      await authService.requestPasswordReset(email);
      setSent(true);
    } catch (e) {
      setError((e as Error).message ?? strings.common.genericError);
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScreenContainer>
      <Text style={[typography.h1, { color: palette.textPrimary, marginTop: spacing.xl }]}>
        {strings.auth.forgotPasswordTitle}
      </Text>
      <Text style={[typography.body, { color: palette.textSecondary, marginTop: spacing.sm }]}>
        {strings.auth.forgotPasswordBody}
      </Text>

      <View style={{ marginTop: spacing.xxl, gap: spacing.lg }}>
        <TextField
          label={strings.auth.email}
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
        />
        {error ? <Text style={{ color: palette.danger }}>{error}</Text> : null}
        {sent ? (
          <Text style={[typography.body, { color: palette.success }]}>{strings.auth.resetEmailSent}</Text>
        ) : (
          <Button label={strings.auth.sendInstructions} onPress={onSubmit} disabled={!email} loading={loading} />
        )}
      </View>
    </ScreenContainer>
  );
}
