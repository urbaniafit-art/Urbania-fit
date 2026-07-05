import React from 'react';
import { StyleProp, Text, View, ViewStyle } from 'react-native';

import { useTheme } from '@/theme';

interface PillProps {
  label: string;
  icon?: React.ReactNode;
  tone?: 'default' | 'highlight' | 'primary';
  style?: StyleProp<ViewStyle>;
}

export function Pill({ label, icon, tone = 'default', style }: PillProps) {
  const { palette, spacing, radii, typography } = useTheme();

  const backgroundColor =
    tone === 'highlight' ? palette.highlight : tone === 'primary' ? palette.primary : palette.surface;
  const textColor = tone === 'default' ? palette.textSecondary : palette.onPrimary;

  return (
    <View
      style={[
        {
          flexDirection: 'row',
          alignItems: 'center',
          gap: spacing.xs,
          backgroundColor,
          borderRadius: radii.pill,
          paddingVertical: spacing.xs,
          paddingHorizontal: spacing.md,
          alignSelf: 'flex-start',
        },
        style,
      ]}
    >
      {icon}
      <Text style={[typography.label, { color: textColor }]}>{label}</Text>
    </View>
  );
}
