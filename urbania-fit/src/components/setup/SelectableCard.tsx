import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, Text, View } from 'react-native';

import { useTheme } from '@/theme';

interface SelectableCardProps {
  label: string;
  description?: string;
  selected: boolean;
  onPress: () => void;
  /** Ionicons name para el círculo izquierdo (opcional, ver mockups 07/13). */
  icon?: React.ComponentProps<typeof Ionicons>['name'];
}

export function SelectableCard({ label, description, selected, onPress, icon }: SelectableCardProps) {
  const { palette, spacing, typography } = useTheme();

  return (
    <Pressable
      onPress={onPress}
      style={{
        borderRadius: 22,
        padding: 18,
        paddingVertical: 22,
        backgroundColor: palette.surfaceCard,
        borderWidth: 2,
        borderColor: selected ? palette.primary : 'transparent',
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
      }}
    >
      {icon ? (
        <View
          style={{
            width: 56,
            height: 56,
            borderRadius: 28,
            backgroundColor: palette.surface,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Ionicons name={icon} size={28} color={selected ? palette.highlight : palette.accent} />
        </View>
      ) : null}

      <View style={{ flex: 1 }}>
        <Text style={[typography.h3, { fontSize: 20, color: palette.textPrimary }]}>{label}</Text>
        {description ? (
          <Text style={[typography.caption, { color: palette.textSecondary, marginTop: 2 }]}>{description}</Text>
        ) : null}
      </View>

      <View
        style={{
          width: 30,
          height: 30,
          borderRadius: 15,
          backgroundColor: selected ? palette.primary : 'transparent',
          borderWidth: selected ? 0 : 2,
          borderColor: palette.textMuted,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {selected ? <Ionicons name="checkmark" size={18} color={palette.onPrimary} /> : null}
      </View>
    </Pressable>
  );
}
