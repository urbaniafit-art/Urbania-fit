import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';

import { Button, Card, Pill, ScreenContainer } from '@/components/ui';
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
  const { palette, spacing, typography } = useTheme();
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
      <Text style={[typography.h1, { color: palette.textPrimary, marginTop: spacing.xl }]}>
        {strings.routines.browseTitle}
      </Text>

      <View style={{ marginTop: spacing.xl, gap: spacing.md }}>
        {templates.map((template) => {
          const isActive = cycleState?.routineTemplateId === template.id;
          return (
            <Card key={template.id}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={[typography.bodyStrong, { color: palette.textPrimary }]}>
                  {template.level ? LEVEL_LABELS[template.level] ?? `Nivel ${template.level}` : trainingType?.name}
                </Text>
                {isActive ? <Pill label={strings.routines.active} tone="highlight" /> : null}
              </View>
              <Text style={[typography.caption, { color: palette.textSecondary, marginTop: spacing.xs }]}>
                {template.daysPerWeek} {strings.routines.daysPerWeek}
              </Text>
              {!isActive ? (
                <View style={{ marginTop: spacing.md }}>
                  <Button
                    label={strings.routines.activate}
                    variant="secondary"
                    loading={activating === template.id}
                    onPress={() => confirmActivate(template.id)}
                  />
                </View>
              ) : null}
            </Card>
          );
        })}
      </View>

      <View style={{ marginTop: spacing.xl }}>
        <Pressable onPress={() => router.push('/(tabs)/home/routines/create')}>
          <Card>
            <Text style={[typography.bodyStrong, { color: palette.primary }]}>{strings.routines.createTitle}</Text>
          </Card>
        </Pressable>
      </View>
    </ScreenContainer>
  );
}
