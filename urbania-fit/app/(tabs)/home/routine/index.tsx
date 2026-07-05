import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';

import { BackButton, Button, ErrorState, ScreenContainer } from '@/components/ui';
import { buildSessionPlanForDay, resolveNextDayNumber } from '@/features/workout/buildSessionPlan';
import type { RoutineSlot } from '@/engine/types';
import { useCatalog } from '@/hooks/useCatalog';
import { useCycleState } from '@/hooks/useCycleState';
import { useAuthStore } from '@/stores/authStore';
import { useProfileStore } from '@/stores/profileStore';
import { useSessionStore } from '@/stores/sessionStore';
import { useTheme } from '@/theme';

export default function RoutineDetailScreen() {
  const { palette, spacing, typography, radii } = useTheme();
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

  const periodizationRow = template
    ? catalog.periodization.find(
        (p) =>
          p.trainingTypeId === template.trainingTypeId &&
          (profile?.level != null ? p.level === profile.level : true) &&
          (cycleState.currentWeek != null ? p.week === cycleState.currentWeek : p.week === null)
      )
    : null;

  const slotCount = day?.blocks.reduce((n, b) => n + b.slots.length, 0) ?? 0;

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

  function goToExercise(exerciseId: string | undefined) {
    if (!exerciseId) return;
    router.push({ pathname: '/(tabs)/home/workout/exercise/[exerciseId]', params: { exerciseId } });
  }

  function renderSlot(slot: RoutineSlot) {
    const exercise = index!.exercisesById.get(slot.defaultExerciseId);
    const setsReps = periodizationRow ? `${periodizationRow.sets} series × ${periodizationRow.reps}` : '';
    const rest = periodizationRow?.restSeconds ? ` · descanso ${periodizationRow.restSeconds}` : '';

    if (slot.setType === 'simple' || !slot.complementExerciseId) {
      return (
        <Pressable
          key={slot.id}
          onPress={() => goToExercise(exercise?.id)}
          style={{
            backgroundColor: palette.surfaceCard,
            borderRadius: radii.lg,
            padding: spacing.lg,
            flexDirection: 'row',
            alignItems: 'center',
            gap: spacing.md,
          }}
        >
          <View style={{ flex: 1 }}>
            <Text style={[typography.bodyStrong, { color: palette.textPrimary }]}>
              {exercise?.name ?? slot.defaultExerciseId}
            </Text>
            {setsReps ? (
              <Text style={[typography.caption, { color: palette.textSecondary, marginTop: 2 }]}>
                {setsReps}
                {rest}
              </Text>
            ) : null}
          </View>
          <Ionicons name="chevron-forward" size={18} color={palette.textMuted} />
        </Pressable>
      );
    }

    const complement = index!.exercisesById.get(slot.complementExerciseId);
    const badgeLabel =
      slot.setType === 'bi_serie' ? 'Bi-serie · sin descanso entre A1 y A2' : 'Super-serie · sin descanso entre ejercicios';

    return (
      <View
        key={slot.id}
        style={{
          backgroundColor: palette.surfaceCard,
          borderRadius: radii.lg,
          padding: spacing.lg,
          gap: spacing.md,
          borderWidth: 1,
          borderColor: palette.primary,
        }}
      >
        <View
          style={{
            alignSelf: 'flex-start',
            backgroundColor: palette.primaryDark,
            borderRadius: radii.pill,
            paddingVertical: 3,
            paddingHorizontal: 10,
          }}
        >
          <Text style={{ fontSize: 12, fontWeight: '700', color: palette.highlight }}>{badgeLabel}</Text>
        </View>

        <View style={{ flexDirection: 'row', gap: spacing.md }}>
          <View style={{ width: 3, borderRadius: 2, backgroundColor: palette.primary }} />
          <View style={{ flex: 1, gap: spacing.md }}>
            {[
              { tag: 'A1', ex: exercise },
              { tag: 'A2', ex: complement },
            ].map(({ tag, ex }, i) => (
              <View key={tag}>
                {i > 0 ? (
                  <View style={{ height: 0.5, backgroundColor: palette.border, marginBottom: spacing.md }} />
                ) : null}
                <Pressable
                  onPress={() => goToExercise(ex?.id)}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}
                >
                  <View
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: 16,
                      backgroundColor: palette.primaryDark,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Text style={{ fontSize: 13, fontWeight: '700', color: palette.highlight }}>{tag}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[typography.bodyStrong, { color: palette.textPrimary }]}>
                      {ex?.name ?? '—'}
                    </Text>
                    {setsReps ? (
                      <Text style={[typography.caption, { color: palette.textSecondary }]}>{setsReps}</Text>
                    ) : null}
                  </View>
                  <Ionicons name="chevron-forward" size={18} color={palette.textMuted} />
                </Pressable>
              </View>
            ))}
          </View>
        </View>
      </View>
    );
  }

  return (
    <ScreenContainer>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <BackButton />
        <Text
          style={[typography.h3, { color: palette.textPrimary, flex: 1, textAlign: 'center', marginRight: 44 }]}
        >
          Rutina del día
        </Text>
      </View>

      <View style={{ marginTop: spacing.md, gap: 4 }}>
        <Text style={[typography.h2, { color: palette.textPrimary }]}>{day.name}</Text>
        <Text style={[typography.caption, { color: palette.textSecondary }]}>
          {slotCount} ejercicios · 45 min aprox. · toca un ejercicio para ver cómo se hace
        </Text>
      </View>

      <View style={{ marginTop: spacing.lg, gap: spacing.md }}>
        {day.blocks.flatMap((block) => block.slots.map((slot) => renderSlot(slot)))}
      </View>

      <View style={{ marginTop: spacing.xxl }}>
        <Button label="Comenzar entrenamiento" onPress={onStart} loading={starting} />
      </View>
    </ScreenContainer>
  );
}
