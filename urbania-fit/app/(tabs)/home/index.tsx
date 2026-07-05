import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import React from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';

import { ErrorState, ScreenContainer } from '@/components/ui';
import { getRepos } from '@/data/repositories';
import { resolveNextDayNumber } from '@/features/workout/buildSessionPlan';
import { useCatalog } from '@/hooks/useCatalog';
import { useCycleState } from '@/hooks/useCycleState';
import { useAuthStore } from '@/stores/authStore';
import { useProfileStore } from '@/stores/profileStore';
import { useTheme } from '@/theme';

function greeting(): string {
  const h = new Date().getHours();
  if (h < 12) return 'Buenos días';
  if (h < 19) return 'Buenas tardes';
  return 'Buenas noches';
}

const QUICK_ACCESS = [
  { icon: 'restaurant-outline' as const, label: 'Nutrición', path: '/(tabs)/home/nutrition' as const },
  { icon: 'play-circle-outline' as const, label: 'Videos', path: '/(tabs)/home/videos' as const },
  { icon: 'people-outline' as const, label: 'Comunidad', path: '/(tabs)/home/community' as const },
  { icon: 'document-text-outline' as const, label: 'Artículos', path: '/(tabs)/home/articles' as const },
  { icon: 'list-outline' as const, label: 'Rutinas', path: '/(tabs)/home/routines' as const },
];

export default function HomeScreen() {
  const { palette, spacing, typography, radii } = useTheme();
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
  const nextDayBlocksCount = nextDay?.blocks.reduce((n, b) => n + b.slots.length, 0) ?? 0;

  return (
    <ScreenContainer>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <View>
          <Text style={[typography.body, { color: palette.textSecondary }]}>{greeting()}</Text>
          <Text style={[typography.h1, { color: palette.textPrimary }]}>
            Hola{user?.name ? `, ${user.name}` : ''}
          </Text>
        </View>
        <View style={{ flexDirection: 'row', gap: spacing.md }}>
          <Pressable onPress={() => router.push('/(tabs)/home/search')} style={{ alignItems: 'center', gap: 3 }}>
            <View
              style={{
                width: 48,
                height: 48,
                borderRadius: 24,
                backgroundColor: palette.surface,
                borderWidth: 1,
                borderColor: palette.border,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Ionicons name="search-outline" size={22} color={palette.highlight} />
            </View>
            <Text style={{ fontSize: 11, color: palette.textSecondary }}>Buscar</Text>
          </Pressable>
          <Pressable onPress={() => router.push('/(tabs)/home/profile')} style={{ alignItems: 'center', gap: 3 }}>
            <View
              style={{
                width: 48,
                height: 48,
                borderRadius: 24,
                backgroundColor: palette.surface,
                borderWidth: 1,
                borderColor: palette.border,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Ionicons name="person-outline" size={22} color={palette.highlight} />
            </View>
            <Text style={{ fontSize: 11, color: palette.textSecondary }}>Perfil</Text>
          </Pressable>
        </View>
      </View>

      {cycleState?.currentWeek ? (
        <View
          style={{
            marginTop: spacing.lg,
            backgroundColor: palette.surfaceCard,
            borderRadius: radii.xl,
            padding: spacing.lg,
            gap: spacing.sm,
          }}
        >
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={[typography.label, { color: palette.accent, letterSpacing: 1.5 }]}>CICLO ACTUAL</Text>
            <Text style={[typography.caption, { color: palette.textSecondary }]}>
              {cycleState.currentWeek} de 4 semanas
            </Text>
          </View>
          <Text style={[typography.h3, { color: palette.textPrimary, fontSize: 20 }]}>
            Semana {cycleState.currentWeek}
            {periodizationRow?.focus ? ` · ${periodizationRow.focus}` : ''}
          </Text>
          <View style={{ height: 6, borderRadius: 3, backgroundColor: palette.border, overflow: 'hidden' }}>
            <View
              style={{
                width: `${(cycleState.currentWeek / 4) * 100}%`,
                height: '100%',
                backgroundColor: palette.highlight,
              }}
            />
          </View>
        </View>
      ) : null}

      <View style={{ marginTop: spacing.lg }}>
        {template && nextDay ? (
          <LinearGradient
            colors={[palette.primary, palette.primaryDark]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{ borderRadius: radii.xl, padding: spacing.xl, gap: spacing.sm }}
          >
            <Text style={[typography.label, { color: palette.highlight, letterSpacing: 1.5 }]}>
              TU PRÓXIMO ENTRENAMIENTO
            </Text>
            <Text style={[typography.h2, { color: '#FFFFFF' }]}>{nextDay.name}</Text>
            <Text style={{ fontSize: 14, color: 'rgba(255,255,255,0.85)' }}>
              {nextDayBlocksCount} ejercicios · 45 min aprox.
            </Text>
            <Pressable
              onPress={() =>
                router.push({ pathname: '/(tabs)/home/routine', params: { dayNumber: String(nextDay.dayNumber) } })
              }
              style={{
                marginTop: spacing.sm,
                height: 56,
                borderRadius: radii.md,
                backgroundColor: palette.highlight,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: spacing.xs,
              }}
            >
              <Ionicons name="play" size={18} color={palette.background} />
              <Text style={[typography.bodyStrong, { color: palette.background }]}>Empezar</Text>
            </Pressable>
          </LinearGradient>
        ) : (
          <View style={{ backgroundColor: palette.surfaceCard, borderRadius: radii.xl, padding: spacing.lg }}>
            <Text style={[typography.body, { color: palette.textSecondary }]}>
              No encontramos una rutina asignada para su configuración actual. Revise su perfil.
            </Text>
          </View>
        )}
      </View>

      <View style={{ marginTop: spacing.xl, gap: spacing.md }}>
        <Text style={[typography.h3, { color: palette.textPrimary }]}>Explorar</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
          {QUICK_ACCESS.map((item) => (
            <Pressable
              key={item.path}
              onPress={() => router.push(item.path)}
              style={{
                width: '31%',
                backgroundColor: palette.surfaceCard,
                borderRadius: radii.lg,
                padding: spacing.md,
                gap: spacing.xs,
              }}
            >
              <Ionicons name={item.icon} color={palette.highlight} size={22} />
              <Text style={[typography.caption, { color: palette.textPrimary }]}>{item.label}</Text>
            </Pressable>
          ))}
        </View>
      </View>
    </ScreenContainer>
  );
}
