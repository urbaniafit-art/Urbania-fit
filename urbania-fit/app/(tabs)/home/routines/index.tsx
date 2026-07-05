import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';

import { BackButton, ScreenContainer } from '@/components/ui';
import { getRepos } from '@/data/repositories';
import { toISODate } from '@/engine';
import type { CycleState } from '@/engine';
import { useCatalog } from '@/hooks/useCatalog';
import { useCycleState } from '@/hooks/useCycleState';
import { strings } from '@/i18n/es';
import { useAuthStore } from '@/stores/authStore';
import { useProfileStore } from '@/stores/profileStore';
import { useTheme } from '@/theme';

const LEVEL_LABELS: Record<number, string> = {
  1: strings.routines.level1,
  2: strings.routines.level2,
  3: strings.routines.level3,
};

export default function RoutinesBrowseScreen() {
  const { palette, spacing, typography, radii } = useTheme();
  const router = useRouter();
  const queryClient = useQueryClient();
  const userId = useAuthStore((s) => s.userId)!;
  const profile = useProfileStore((s) => s.profile);
  const { catalog } = useCatalog();
  const { data: cycleState } = useCycleState(userId, catalog, profile);
  const [activating, setActivating] = useState<string | null>(null);

  if (!catalog || !profile?.trainingTypeId) {
    return (
      <ScreenContainer>
        <Text style={[typography.body, { color: palette.textSecondary, marginTop: spacing.xl }]}>
          {strings.common.loading}
        </Text>
      </ScreenContainer>
    );
  }

  const trainingType = catalog.trainingTypes.find((t) => t.id === profile.trainingTypeId);
  const templates = catalog.routineTemplates
    .filter((t) => t.trainingTypeId === profile.trainingTypeId && t.daysPerWeek === profile.daysPerWeek)
    .sort((a, b) => (a.level ?? 0) - (b.level ?? 0));

  async function activate(templateId: string) {
    setActivating(templateId);
    try {
      const today = toISODate(new Date());
      const newState: CycleState = {
        userId,
        routineTemplateId: templateId,
        cycleStartDate: today,
        currentWeek: trainingType?.hasPeriodization ? 1 : null,
        weekStartDate: today,
        lastWorkoutDate: null,
        levelStartedAt: today,
        completedDaysThisWeek: [],
      };
      await getRepos().cycle.saveCycleState(newState);
      queryClient.setQueryData(['cycle-state', userId], newState);
      router.back();
    } finally {
      setActivating(null);
    }
  }

  function confirmActivate(templateId: string) {
    Alert.alert(strings.routines.activateConfirmTitle, strings.routines.activateConfirmBody, [
      { text: strings.common.cancel, style: 'cancel' },
      { text: strings.routines.activate, onPress: () => activate(templateId) },
    ]);
  }

  return (
    <ScreenContainer>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <BackButton />
        <Text style={[typography.h3, { color: palette.textPrimary, flex: 1, textAlign: 'center', marginRight: 44 }]}>
          {strings.routines.browseTitle}
        </Text>
      </View>

      <Text style={[typography.caption, { color: palette.textSecondary, marginTop: spacing.md }]}>
        Plantillas para su perfil: {trainingType?.name} · {profile.daysPerWeek} días
      </Text>

      <View style={{ marginTop: spacing.md, gap: spacing.md }}>
        {templates.map((template) => {
          const isActive = cycleState?.routineTemplateId === template.id;
          return (
            <View
              key={template.id}
              style={{
                backgroundColor: palette.surfaceCard,
                borderRadius: radii.xl,
                padding: spacing.lg,
                gap: spacing.sm,
                borderWidth: isActive ? 1 : 0,
                borderColor: palette.primary,
              }}
            >
              <View style={{ flexDirection: 'row', gap: spacing.sm }}>
                {template.level ? (
                  <View style={{ backgroundColor: palette.primaryDark, borderRadius: radii.pill, paddingVertical: 4, paddingHorizontal: 10 }}>
                    <Text style={{ fontSize: 12, fontWeight: '700', color: palette.highlight }}>
                      NIVEL {template.level}
                    </Text>
                  </View>
                ) : null}
                {isActive ? (
                  <View style={{ backgroundColor: palette.primaryDark, borderRadius: radii.pill, paddingVertical: 4, paddingHorizontal: 10 }}>
                    <Text style={{ fontSize: 12, fontWeight: '700', color: palette.success }}>ACTIVA</Text>
                  </View>
                ) : null}
              </View>
              <Text style={[typography.h3, { color: palette.textPrimary }]}>
                {template.level ? LEVEL_LABELS[template.level] ?? `Nivel ${template.level}` : trainingType?.name}
                {` · ${template.daysPerWeek} días`}
              </Text>
              {!isActive ? (
                <Pressable
                  onPress={() => confirmActivate(template.id)}
                  disabled={activating === template.id}
                  style={{
                    height: 48,
                    borderRadius: 14,
                    borderWidth: 1.5,
                    borderColor: palette.primary,
                    alignItems: 'center',
                    justifyContent: 'center',
                    opacity: activating === template.id ? 0.6 : 1,
                  }}
                >
                  <Text style={{ fontSize: 15, fontWeight: '700', color: palette.highlight }}>
                    {strings.routines.activate}
                  </Text>
                </Pressable>
              ) : null}
            </View>
          );
        })}
      </View>

      <View style={{ marginTop: spacing.xl }}>
        <Pressable
          onPress={() => router.push('/(tabs)/home/routines/create')}
          style={{
            backgroundColor: palette.surfaceCard,
            borderRadius: radii.xl,
            padding: spacing.lg,
            alignItems: 'center',
          }}
        >
          <Text style={[typography.bodyStrong, { color: palette.highlight }]}>{strings.routines.createTitle}</Text>
        </Pressable>
      </View>
    </ScreenContainer>
  );
}
