import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { Pressable, Text, View } from 'react-native';

import { strings } from '@/i18n/es';
import { useTheme } from '@/theme';

interface ErrorStateProps {
  onRetry: () => void;
  message?: string;
}

/** Estado de error genérico para listas/detalle cuando una query falla. Siempre ofrece reintentar. */
export function ErrorState({ onRetry, message = strings.common.genericError }: ErrorStateProps) {
  const { palette, spacing, typography, radii } = useTheme();

  return (
    <View style={{ alignItems: 'center', gap: spacing.md, paddingVertical: spacing.xxl, paddingHorizontal: spacing.xl }}>
      <View
        style={{
          width: 88,
          height: 88,
          borderRadius: 44,
          backgroundColor: 'rgba(229,72,77,0.12)',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Ionicons name="cloud-offline-outline" size={40} color={palette.danger} />
      </View>
      <Text style={[typography.h3, { color: palette.textPrimary, textAlign: 'center' }]}>
        {strings.common.errorStateTitle}
      </Text>
      <Text style={[typography.body, { color: palette.textSecondary, textAlign: 'center' }]}>{message}</Text>
      <Pressable onPress={onRetry} style={{ marginTop: spacing.xs }}>
        <LinearGradient
          colors={[palette.primary, palette.primaryDark]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{
            height: 56,
            borderRadius: radii.xl,
            paddingHorizontal: spacing.xl,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: spacing.xs,
          }}
        >
          <Ionicons name="refresh" size={18} color="#FFFFFF" />
          <Text style={{ fontSize: 17, fontWeight: '700', color: '#FFFFFF' }}>{strings.common.retry}</Text>
        </LinearGradient>
      </Pressable>
    </View>
  );
}
