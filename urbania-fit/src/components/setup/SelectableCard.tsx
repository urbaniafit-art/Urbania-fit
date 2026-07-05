import React from 'react';
import { Pressable, Text } from 'react-native';

import { useTheme } from '@/theme';

interface SelectableCardProps {
  label: string;
  description?: string;
  selected: boolean;
  onPress: () => void;
}

export function SelectableCard({ label, description, selected, onPress }: SelectableCardProps) {
  const { palette, spacing, radii, typography } = useTheme();

  return (
    <Pressable
      onPress={onPress}
      style={{
        borderRadius: radii.lg,
        padding: spacing.lg,
        backgroundColor: selected ? palette.primary : palette.surfaceCard,
        borderWidth: selected ? 0 : 1,
        borderColor: palette.border,
      }}
    >
      <Text style={[typography.bodyStrong, { color: selected ? palette.onPrimary : palette.textPrimary }]}>
        {label}
      </Text>
      {description ? (
        <Text
          style={[
            typography.caption,
            { color: selected ? palette.onPrimary : palette.textSecondary, marginTop: 4 },
          ]}
        >
          {description}
        </Text>
      ) : null}
    </Pressable>
  );
}
