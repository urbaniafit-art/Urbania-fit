import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, Text, View } from 'react-native';

import { useTheme } from '@/theme';

interface EmptyStateProps {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  title: string;
  body: string;
  actionLabel?: string;
  onAction?: () => void;
}

/** Estado vacío ilustrado (ver mockup EST-B): icono circular + título + cuerpo + acción opcional. */
export function EmptyState({ icon, title, body, actionLabel, onAction }: EmptyStateProps) {
  const { palette, spacing, typography, radii } = useTheme();

  return (
    <View style={{ alignItems: 'center', gap: spacing.md, paddingVertical: spacing.xxl, paddingHorizontal: spacing.xl }}>
      <View
        style={{
          width: 88,
          height: 88,
          borderRadius: 44,
          backgroundColor: palette.surface,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Ionicons name={icon} size={40} color={palette.textMuted} />
      </View>
      <Text style={[typography.h3, { color: palette.textPrimary, textAlign: 'center' }]}>{title}</Text>
      <Text style={[typography.body, { color: palette.textSecondary, textAlign: 'center' }]}>{body}</Text>
      {actionLabel && onAction ? (
        <Pressable
          onPress={onAction}
          style={{
            marginTop: spacing.xs,
            height: 52,
            borderRadius: radii.md,
            borderWidth: 1.5,
            borderColor: palette.primary,
            paddingHorizontal: spacing.xl,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text style={{ fontSize: 16, fontWeight: '700', color: palette.highlight }}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}
