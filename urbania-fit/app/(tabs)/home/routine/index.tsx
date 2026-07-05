import { useQuery } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';

import { Button, Card, ErrorState, ScreenContainer } from '@/components/ui';
import { buildSessionPlanForDay, resolveNextDayNumber } from '@/features/workout/buildSessionPlan';
import { useCatalog } from '@/hooks/useCatalog';
import { useCycleState } from '@/hooks/useCycleState';
import { useAuthStore } from '@/stores/authStore';
import { useProfileStore } from '@/stores/profileStore';
import { useSessionStore } from '@/stores/sessionStore';
import { useTheme } from '@/theme';

export default function RoutineDetailScreen() {
  const { palette, spacing, typography } = useTheme();
  const router = useRouter();
  const { dayNumber: dayNumberParam } = useLocalSearchParams<{ dayNumber?: string }>();
  const userId = useAuthStore((s) => s.userId)!;
  const profile = useProfileStore((s) => s.profile);
  const { catalog, index, isLoading: catalogLoading } = useCatalog();
  const { data: cycleState, isLoading: cycleLoading, error: cycleError, refetch: refetchCycle } = useCycleState(
    userId,
    catalog,
    profile
  );
  const startSession = useSessionStore((s) => s.start);
  const [starting, setStarting] = useState(false);

  const isLoading = catalogLoading || cycleLoading;

  if (isLoading) {
    return (
      <ScreenContainer scroll={false}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator color={palette.primary} />
        </View>
      </ScreenContainer>
    );
  }

  if (cycleError) {
    return (
      <ScreenContainer>
        <ErrorState onRetry={refetchCycle} />
      </ScreenContainer>
    );
  }

  if (!catalog || !cycleState || !index) {
    return (
      <ScreenContainer>
        <Text style={[typography.body, { color: palette.textSecondary, marginTop: spacing.xl }]}>
          No se encontró el día solicitado.
        </Text>
      </ScreenContainer>
    );
  }

  const dayNumber = dayNumberParam ? parseInt(dayNumberParam, 10) : resolveNextDayNumber(catalog, cycleState);
  const template = index.templatesById.get(cycleState.routineTemplateId);
  const day = template?.days.find((d) => d.dayNumber === dayNumber);

  async function onStart() {
    if (!template || !day || !profile) return;
    setStarting(true);
    try {
      const plan = await buildSessionPlanForDay({ userId, catalog: catalog!, cycleState: cycleState!, profile, dayNumber: day.dayNumber });
      if (!plan) return;
      await startSession(userId, plan);
      router.push('/(tabs)/home/workout/session');
    } finally {
      setStarting(false);
    }
  }

  if (!template || !day) {
    return (
      <ScreenContainer>
        <Text style={[typography.body, { color: palette.textSecondary, marginTop: spacing.xl }]}>
          No se encontró el día solicitado.
        </Text>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <Text style={[typography.h1, { color: palette.textPrimary, marginTop: spacing.xl }]}>{day.name}</Text>

      <View style={{ marginTop: spacing.xl, gap: spacing.md }}>
        {day.blocks.map((block) => (
          <Card key={block.id}>
            <Text style={[typography.label, { color: palette.highlight }]}>{block.muscleGroupId.toUpperCase()}</Text>
            <View style={{ marginTop: spacing.sm, gap: spacing.sm }}>
              {block.slots.map((slot) => {
                const exercise = index.exercisesById.get(slot.defaultExerciseId);
                return (
                  <View key={slot.id} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <Text
                      style={[typography.body, { color: palette.textPrimary }]}
                      onPress={() =>
                        exercise &&
                        router.push({ pathname: '/(tabs)/home/workout/exercise/[exerciseId]', params: { exerciseId: exercise.id } })
                      }
                    >
                      {exercise?.name ?? slot.defaultExerciseId}
                    </Text>
                    {slot.setType !== 'simple' ? (
                      <Text style={[typography.caption, { color: palette.textSecondary }]}>{slot.setType}</Text>
                    ) : null}
                  </View>
                );
              })}
            </View>
          </Card>
        ))}
      </View>

      <View style={{ marginTop: spacing.xxl }}>
        <Button label="Comenzar entrenamiento" onPress={onStart} loading={starting} />
      </View>
    </ScreenContainer>
  );
}
