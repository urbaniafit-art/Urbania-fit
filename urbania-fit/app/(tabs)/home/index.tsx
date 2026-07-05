import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import React from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';

import { Button, Card, ErrorState, Pill, ScreenContainer } from '@/components/ui';
import { getRepos } from '@/data/repositories';
import { resolveNextDayNumber } from '@/features/workout/buildSessionPlan';
import { useCatalog } from '@/hooks/useCatalog';
import { useCycleState } from '@/hooks/useCycleState';
import { useAuthStore } from '@/stores/authStore';
import { useProfileStore } from '@/stores/profileStore';
import { useTheme } from '@/theme';

export default function HomeScreen() {
  const { palette, spacing, typography } = useTheme();
  const router = useRouter();
  const userId = useAuthStore((s) => s.userId)!;
  const profile = useProfileStore((s) => s.profile);
  const { catalog, isLoading: catalogLoading, error: catalogError } = useCatalog();
  const { data: cycleState, isLoading: cycleLoading, error: cycleError, refetch: refetchCycle } = useCycleState(
    userId,
    catalog,
    profile
  );

  const { data: user } = useQuery({
    queryKey: ['user', userId],
    queryFn: () => getRepos().user.getUserById(userId),
  });

  const isLoading = catalogLoading || cycleLoading;
  const error = catalogError || cycleError;

  if (isLoading) {
    return (
      <ScreenContainer scroll={false}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator color={palette.primary} />
        </View>
      </ScreenContainer>
    );
  }

  if (error) {
    return (
      <ScreenContainer>
        <ErrorState onRetry={refetchCycle} />
      </ScreenContainer>
    );
  }

  const trainingType = catalog?.trainingTypes.find((t) => t.id === profile?.trainingTypeId);
  const periodizationRow =
    catalog && trainingType && cycleState
      ? catalog.periodization.find(
          (p) =>
            p.trainingTypeId === trainingType.id &&
            (trainingType.hasLevels ? p.level === profile?.level : true) &&
            (trainingType.hasPeriodization ? p.week === cycleState.currentWeek : p.week === null)
        )
      : null;

  const nextDayNumber = catalog && cycleState ? resolveNextDayNumber(catalog, cycleState) : null;
  const template = catalog?.routineTemplates.find((t) => t.id === cycleState?.routineTemplateId);
  const nextDay = template?.days.find((d) => d.dayNumber === nextDayNumber);

  return (
    <ScreenContainer>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: spacing.xl }}>
        <Text style={[typography.h1, { color: palette.textPrimary }]}>Hola{user?.name ? `, ${user.name}` : ''}</Text>
        <View style={{ flexDirection: 'row', gap: spacing.lg }}>
          <Pressable onPress={() => router.push('/(tabs)/home/search')}>
            <Ionicons name="search" color={palette.textPrimary} size={24} />
          </Pressable>
          <Pressable onPress={() => router.push('/(tabs)/home/profile')}>
            <Ionicons name="person-circle-outline" color={palette.textPrimary} size={26} />
          </Pressable>
        </View>
      </View>
      {cycleState?.currentWeek ? (
        <Pill
          label={`Semana ${cycleState.currentWeek} · ${periodizationRow?.focus ?? ''}`}
          tone="highlight"
          style={{ marginTop: spacing.sm }}
        />
      ) : null}

      <View style={{ marginTop: spacing.xl }}>
        {template && nextDay ? (
          <Card>
            <Text style={[typography.label, { color: palette.textSecondary }]}>PRÓXIMO ENTRENAMIENTO</Text>
            <Text style={[typography.h2, { color: palette.textPrimary, marginTop: spacing.xs }]}>{nextDay.name}</Text>
            {periodizationRow ? (
              <Text style={[typography.body, { color: palette.textSecondary, marginTop: spacing.xs }]}>
                {periodizationRow.focusLoad}
              </Text>
            ) : null}
            <View style={{ marginTop: spacing.lg }}>
              <Button
                label="Ver rutina"
                onPress={() => router.push({ pathname: '/(tabs)/home/routine', params: { dayNumber: String(nextDay.dayNumber) } })}
              />
            </View>
          </Card>
        ) : (
          <Card>
            <Text style={[typography.body, { color: palette.textSecondary }]}>
              No encontramos una rutina asignada para su configuración actual. Revise su perfil.
            </Text>
          </Card>
        )}
      </View>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.xl }}>
        {[
          { icon: 'restaurant' as const, label: 'Nutrición', path: '/(tabs)/home/nutrition' as const },
          { icon: 'play-circle' as const, label: 'Videos', path: '/(tabs)/home/videos' as const },
          { icon: 'people' as const, label: 'Comunidad', path: '/(tabs)/home/community' as const },
          { icon: 'document-text' as const, label: 'Artículos', path: '/(tabs)/home/articles' as const },
          { icon: 'list' as const, label: 'Rutinas', path: '/(tabs)/home/routines' as const },
        ].map((item) => (
          <Pressable key={item.path} onPress={() => router.push(item.path)} style={{ width: '31%' }}>
            <Card>
              <Ionicons name={item.icon} color={palette.highlight} size={22} />
              <Text style={[typography.caption, { color: palette.textPrimary, marginTop: spacing.xs }]}>
                {item.label}
              </Text>
            </Card>
          </Pressable>
        ))}
      </View>
    </ScreenContainer>
  );
}
