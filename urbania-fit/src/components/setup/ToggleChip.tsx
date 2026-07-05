import React from 'react';
import { Pressable, Text } from 'react-native';

import { useTheme } from '@/theme';

interface ToggleChipProps {
  label: string;
  selected: boolean;
  onPress: () => void;
}

export function ToggleChip({ label, selected, onPress }: ToggleChipProps) {
  const { palette, spacing, radii, typography } = useTheme();

  return (
    <Pressable
      onPress={onPress}
      style={{
        minHeight: 40,
        justifyContent: 'center',
        paddingHorizontal: spacing.md,
        borderRadius: radii.pill,
        backgroundColor: selected ? palette.primary : palette.surface,
        borderWidth: selected ? 0 : 1,
        borderColor: palette.border,
      }}
    >
      <Text style={[typography.label, { color: selected ? palette.onPrimary : palette.textSecondary }]}>
        {label}
      </Text>
    </Pressable>
  );
}
