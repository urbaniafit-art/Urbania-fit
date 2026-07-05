import React from 'react';
import { View } from 'react-native';

import { useTheme } from '@/theme';

interface ProgressBarProps {
  /** 0-1 */
  progress: number;
  height?: number;
}

export function ProgressBar({ progress, height = 6 }: ProgressBarProps) {
  const { palette, radii } = useTheme();
  const clamped = Math.max(0, Math.min(1, progress));

  return (
    <View
      style={{
        height,
        borderRadius: radii.pill,
        backgroundColor: palette.surface,
        overflow: 'hidden',
      }}
    >
      <View
        style={{
          width: `${clamped * 100}%`,
          height: '100%',
          borderRadius: radii.pill,
          backgroundColor: palette.primary,
        }}
      />
    </View>
  );
}
