import { useRouter } from 'expo-router';
import React from 'react';
import { Text, View } from 'react-native';

import { Button, ScreenContainer } from '@/components/ui';
import { strings } from '@/i18n/es';
import { useTheme } from '@/theme';

interface SetupStepLayoutProps {
  title: string;
  body?: string;
  children?: React.ReactNode;
  onContinue: () => void;
  continueLabel?: string;
  continueDisabled?: boolean;
  continueLoading?: boolean;
  showBack?: boolean;
}

/** Chrome consistente de cada paso del wizard: back + título + body + contenido + botón continuar. */
export function SetupStepLayout({
  title,
  body,
  children,
  onContinue,
  continueLabel = strings.common.continue,
  continueDisabled,
  continueLoading,
  showBack = true,
}: SetupStepLayoutProps) {
  const { palette, spacing, typography } = useTheme();
  const router = useRouter();

  return (
    <ScreenContainer>
      {showBack && router.canGoBack() ? (
        <Text
          onPress={() => router.back()}
          style={[typography.bodyStrong, { color: palette.highlight, marginBottom: spacing.lg }]}
        >
          {`‹ ${strings.common.back}`}
        </Text>
      ) : null}

      <Text style={[typography.h1, { color: palette.textPrimary }]}>{title}</Text>
      {body ? (
        <Text style={[typography.body, { color: palette.textSecondary, marginTop: spacing.sm }]}>{body}</Text>
      ) : null}

      <View style={{ marginTop: spacing.xxl, gap: spacing.lg }}>{children}</View>

      <View style={{ marginTop: spacing.xxl }}>
        <Button
          label={continueLabel}
          onPress={onContinue}
          disabled={continueDisabled}
          loading={continueLoading}
        />
      </View>
    </ScreenContainer>
  );
}
