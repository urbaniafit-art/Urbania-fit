import React from 'react';
import { ScrollView, StyleProp, View, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/theme';

interface ScreenContainerProps {
  children: React.ReactNode;
  scroll?: boolean;
  style?: StyleProp<ViewStyle>;
  edges?: Array<'top' | 'bottom'>;
}

/** Fondo temático + safe area + padding estándar. Base de casi toda pantalla. */
export function ScreenContainer({ children, scroll = true, style, edges = ['top', 'bottom'] }: ScreenContainerProps) {
  const { palette, spacing } = useTheme();
  const insets = useSafeAreaInsets();

  const paddingStyle = {
    paddingTop: edges.includes('top') ? insets.top + spacing.md : spacing.md,
    paddingBottom: edges.includes('bottom') ? insets.bottom + spacing.md : spacing.md,
    paddingHorizontal: spacing.page,
  };

  if (scroll) {
    return (
      <ScrollView
        style={{ flex: 1, backgroundColor: palette.background }}
        contentContainerStyle={[paddingStyle, style]}
      >
        {children}
      </ScrollView>
    );
  }

  return <View style={[{ flex: 1, backgroundColor: palette.background }, paddingStyle, style]}>{children}</View>;
}
