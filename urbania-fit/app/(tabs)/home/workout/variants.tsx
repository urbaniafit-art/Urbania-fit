import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';

import { ScreenContainer } from '@/components/ui';
import { getRepos } from '@/data/repositories';
import { getVariantOptions, VariantOption } from '@/engine';
import { useCatalog } from '@/hooks/useCatalog';
import { useAuthStore } from '@/stores/authStore';
import { useSessionStore } from '@/stores/sessionStore';
import { useTheme } from '@/theme';

export default function VariantsScreen() {
  const { palette, spacing, typography, radii } = useTheme();
  const router = useRouter();
  const { itemIndex } = useLocalSearchParams<{ itemIndex: string }>();
  const userId = useAuthStore((s) => s.userId)!;
  const player = useSessionStore((s) => s.player);
  const dispatch = useSessionStore((s) => s.dispatch);
  const { index } = useCatalog();
  const [options, setOptions] = useState<VariantOption[] | null>(null);

  const idx = parseInt(itemIndex ?? '0', 10);
  const item = player?.plan.items[idx];
  const template = index?.templatesById.get(player?.plan.templateId ?? '');
  const isGym = template?.trainingTypeId === 'gym';

  useEffect(() => {
    (async () => {
      if (!index || !item?.slotId) return;
      const slot = index.slotsById.get(item.slotId);
      if (!slot) return;
      const equipmentList = await getRepos().user.getEquipment(userId);
      const opts = getVariantOptions({
        slot,
        currentExerciseId: item.exercise.id,
        userEquipment: new Set(equipmentList),
        index,
        minimumRequired: isGym ? 4 : 2,
        allowProgressionFallback: !isGym,
      });
      setOptions(opts);
    })();
  }, [index, item?.slotId, item?.exercise.id, userId, isGym]);

  function choose(option: VariantOption) {
    if (!option.available) return;
    dispatch({ type: 'SUBSTITUTE_FOR_SESSION', itemIndex: idx, exercise: option.exercise });
    router.back();
  }

  if (!item || !options) {
    return (
      <ScreenContainer scroll={false}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator color={palette.primary} />
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <View
        style={{
          width: 40,
          height: 5,
          borderRadius: 3,
          backgroundColor: palette.textMuted,
          alignSelf: 'center',
          marginBottom: spacing.md,
        }}
      />
      <Text style={[typography.h2, { color: palette.textPrimary }]}>Sustituir ejercicio</Text>
      <Text style={[typography.caption, { color: palette.textSecondary, marginTop: 4 }]}>
        El cambio aplica solo a esta sesión.
      </Text>

      <View style={{ marginTop: spacing.lg, gap: spacing.md }}>
        {options.length === 0 ? (
          <Text style={[typography.body, { color: palette.textSecondary }]}>No hay variantes disponibles.</Text>
        ) : null}
        {options.map((option) => {
          const isCurrent = option.exercise.id === item.exercise.id;
          const equipment = index?.equipmentById.get(option.exercise.equipmentTypeId);

          return (
            <Pressable
              key={option.exercise.id}
              onPress={() => choose(option)}
              disabled={!option.available}
              style={{
                backgroundColor: palette.surfaceCard,
                borderRadius: radii.lg,
                padding: spacing.md,
                flexDirection: 'row',
                alignItems: 'center',
                gap: spacing.md,
                opacity: option.available ? 1 : 0.5,
                borderWidth: isCurrent ? 1.5 : 0,
                borderColor: palette.primary,
              }}
            >
              <View style={{ flex: 1 }}>
                <Text style={[typography.bodyStrong, { color: palette.textPrimary }]}>{option.exercise.name}</Text>
                {!option.available ? (
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 }}>
                    <Ionicons name="alert-circle" size={14} color={palette.danger} />
                    <Text style={{ fontSize: 13, color: palette.danger }}>Falta: {equipment?.name ?? 'equipamiento'}</Text>
                  </View>
                ) : (
                  <Text style={[typography.caption, { color: palette.textSecondary, marginTop: 2 }]}>
                    {equipment?.name ?? (option.kind === 'progression' ? 'Variante de progresión' : 'Sustitución')}
                  </Text>
                )}
              </View>
              {option.available ? (
                <View
                  style={{
                    width: 26,
                    height: 26,
                    borderRadius: 13,
                    backgroundColor: isCurrent ? palette.primary : 'transparent',
                    borderWidth: isCurrent ? 0 : 1.5,
                    borderColor: palette.textMuted,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {isCurrent ? <Ionicons name="checkmark" size={16} color="#FFFFFF" /> : null}
                </View>
              ) : null}
            </Pressable>
          );
        })}
      </View>
    </ScreenContainer>
  );
}
