import React from 'react';
import { StyleProp, View, ViewStyle } from 'react-native';

import { useTheme } from '@/theme';

interface CardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  padded?: boolean;
}

export function Card({ children, style, padded = true }: CardProps) {
  const { palette, spacing, radii, elevation } = useTheme();
  return (
    <View
      style={[
        {
          backgroundColor: palette.surfaceCard,
          borderRadius: radii.lg,
          padding: padded ? spacing.lg : 0,
          overflow: 'hidden',
        },
        elevation.card,
        style,
      ]}
    >
      {children}
    </View>
  );
}
