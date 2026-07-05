import { useRouter } from 'expo-router';
import React from 'react';
import { Text, View } from 'react-native';

import { BackButton, Button, ScreenContainer } from '@/components/ui';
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
  /** Paso actual del asistente (1-12), para la barra de progreso del header. */
  step?: number;
  totalSteps?: number;
}

/** Chrome consistente de cada paso del wizard: back + progreso + título + body + contenido + botón continuar. */
export function SetupStepLayout({
  title,
  body,
  children,
  onContinue,
  continueLabel = strings.common.continue,
  continueDisabled,
  continueLoading,
  showBack = true,
  step,
  totalSteps = 12,
}: SetupStepLayoutProps) {
  const { palette, spacing, typography } = useTheme();
  const router = useRouter();

  return (
    <ScreenContainer>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
        {showBack && router.canGoBack() ? <BackButton /> : <View style={{ width: 44 }} />}
        {step != null ? (
          <>
            <View
              style={{
                flex: 1,
                height: 6,
                borderRadius: 3,
                backgroundColor: palette.border,
                overflow: 'hidden',
              }}
            >
              <View
                style={{
                  width: `${Math.min(100, (step / totalSteps) * 100)}%`,
                  height: '100%',
                  backgroundColor: palette.highlight,
                }}
              />
            </View>
            <Text style={[typography.caption, { color: palette.textSecondary }]}>
              {step}/{totalSteps}
            </Text>
          </>
        ) : (
          <View style={{ flex: 1 }} />
        )}
      </View>

      <Text style={[typography.title1, { color: palette.textPrimary, marginTop: spacing.xl }]}>{title}</Text>
      {body ? (
        <Text style={[typography.body, { color: palette.textSecondary, marginTop: spacing.sm }]}>{body}</Text>
      ) : null}

      <View style={{ marginTop: spacing.xl, gap: spacing.lg }}>{children}</View>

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
