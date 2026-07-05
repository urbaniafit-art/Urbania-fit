import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { ActivityIndicator, Pressable, PressableProps, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/theme';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost';

interface ButtonProps extends Omit<PressableProps, 'style'> {
  label: string;
  variant?: ButtonVariant;
  loading?: boolean;
  disabled?: boolean;
}

export function Button({ label, variant = 'primary', loading, disabled, ...pressableProps }: ButtonProps) {
  const { palette, spacing, radii, typography } = useTheme();
  const isDisabled = disabled || loading;

  const textColor = variant === 'primary' ? palette.onPrimary : palette.textPrimary;
  const height = variant === 'primary' ? 56 : 48;

  const content = loading ? (
    <ActivityIndicator color={textColor} />
  ) : (
    <Text style={[typography.bodyStrong, { color: textColor }]}>{label}</Text>
  );

  if (variant === 'primary') {
    return (
      <Pressable {...pressableProps} disabled={isDisabled}>
        {({ pressed }) => (
          <LinearGradient
            colors={[palette.primary, palette.primaryDark]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[
              styles.base,
              {
                height,
                borderRadius: radii.pill,
                paddingHorizontal: spacing.xl,
                opacity: isDisabled ? 0.5 : pressed ? 0.85 : 1,
              },
            ]}
          >
            {content}
          </LinearGradient>
        )}
      </Pressable>
    );
  }

  const backgroundColor = variant === 'secondary' ? palette.surfaceCard : 'transparent';
  const borderColor = variant === 'ghost' ? palette.border : 'transparent';

  return (
    <Pressable
      {...pressableProps}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.base,
        {
          height,
          backgroundColor,
          borderColor,
          borderWidth: variant === 'ghost' ? 1 : 0,
          paddingHorizontal: spacing.xl,
          borderRadius: radii.pill,
          opacity: isDisabled ? 0.5 : pressed ? 0.85 : 1,
        },
      ]}
    >
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
