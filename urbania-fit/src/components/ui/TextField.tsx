import React from 'react';
import { Text, TextInput, TextInputProps, View } from 'react-native';

import { useTheme } from '@/theme';

interface TextFieldProps extends TextInputProps {
  label?: string;
  error?: string;
}

export function TextField({ label, error, style, ...inputProps }: TextFieldProps) {
  const { palette, spacing, radii, typography } = useTheme();

  return (
    <View style={{ gap: spacing.xs }}>
      {label ? <Text style={[typography.label, { color: palette.textSecondary }]}>{label}</Text> : null}
      <TextInput
        placeholderTextColor={palette.textMuted}
        style={[
          {
            backgroundColor: palette.surface,
            borderRadius: radii.md,
            paddingVertical: spacing.md,
            paddingHorizontal: spacing.lg,
            color: palette.textPrimary,
            fontSize: typography.body.fontSize,
            borderWidth: error ? 1 : 0,
            borderColor: palette.danger,
          },
          style,
        ]}
        {...inputProps}
      />
      {error ? <Text style={[typography.caption, { color: palette.danger }]}>{error}</Text> : null}
    </View>
  );
}
