import React from 'react';
import { Text, View } from 'react-native';

import { strings } from '@/i18n/es';
import { useTheme } from '@/theme';

import { Button } from './Button';

interface ErrorStateProps {
  onRetry: () => void;
  message?: string;
}

/** Estado de error genérico para listas/detalle cuando una query falla. Siempre ofrece reintentar. */
export function ErrorState({ onRetry, message = strings.common.genericError }: ErrorStateProps) {
  const { palette, spacing, typography } = useTheme();

  return (
    <View style={{ gap: spacing.md, alignItems: 'flex-start' }}>
      <Text style={[typography.body, { color: palette.textSecondary }]}>{message}</Text>
      <Button label={strings.common.retry} variant="secondary" onPress={onRetry} />
    </View>
  );
}
