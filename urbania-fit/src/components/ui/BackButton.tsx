import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable } from 'react-native';

import { useTheme } from '@/theme';

interface BackButtonProps {
  onPress?: () => void;
}

/** Círculo 44x44 con chevron-back, patrón repetido en headers de auth/setup (ver hoja de tokens del diseño). */
export function BackButton({ onPress }: BackButtonProps) {
  const { palette } = useTheme();
  const router = useRouter();

  return (
    <Pressable
      onPress={onPress ?? (() => router.back())}
      style={{
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: palette.surface,
        borderWidth: 1,
        borderColor: palette.border,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Ionicons name="chevron-back" size={22} color={palette.textPrimary} />
    </Pressable>
  );
}
