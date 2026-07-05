import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';

import { Card, ScreenContainer } from '@/components/ui';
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
      <Text style={[typography.h1, { color: palette.textPrimary, marginTop: spacing.xl }]}>Variantes</Text>
      <Text style={[typography.body, { color: palette.textSecondary, marginTop: spacing.xs }]}>
        Reemplazo válido solo para esta sesión.
      </Text>

      <View style={{ marginTop: spacing.xl, gap: spacing.sm }}>
        {options.length === 0 ? (
          <Text style={[typography.body, { color: palette.textSecondary }]}>No hay variantes disponibles.</Text>
        ) : null}
        {options.map((option) => (
          <Card
            key={option.exercise.id}
            style={{
              opacity: option.available ? 1 : 0.5,
              borderRadius: radii.lg,
            }}
          >
            <Text
              onPress={() => choose(option)}
              style={[typography.bodyStrong, { color: palette.textPrimary }]}
            >
              {option.exercise.name}
            </Text>
            <Text style={[typography.caption, { color: palette.textSecondary, marginTop: 4 }]}>
              {option.kind === 'progression' ? 'Variante de progresión' : 'Sustitución'}
              {!option.available ? ' · sin el equipamiento necesario' : ''}
            </Text>
          </Card>
        ))}
      </View>
    </ScreenContainer>
  );
}
