import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Text, View } from 'react-native';

import { Button, Card, ScreenContainer } from '@/components/ui';
import { getRepos } from '@/data/repositories';
import { evaluateTriggers, toISODate } from '@/engine';
import { useCatalog } from '@/hooks/useCatalog';
import { useCycleState } from '@/hooks/useCycleState';
import { useAuthStore } from '@/stores/authStore';
import { useProfileStore } from '@/stores/profileStore';
import { useSessionStore } from '@/stores/sessionStore';
import { useTheme } from '@/theme';

export default function SessionSummaryScreen() {
  const { palette, spacing, typography } = useTheme();
  const router = useRouter();
  const userId = useAuthStore((s) => s.userId)!;
  const profile = useProfileStore((s) => s.profile);
  const update = useProfileStore((s) => s.update);
  const { catalog } = useCatalog();
  const { data: cycleState, markDayCompleted } = useCycleState(userId, catalog, profile);
  const player = useSessionStore((s) => s.player);
  const finish = useSessionStore((s) => s.finish);
  const clearSession = useSessionStore((s) => s.clear);
  const [feltEasy, setFeltEasy] = useState(false);
  const [loading, setLoading] = useState(false);
  const [suggestion, setSuggestion] = useState<'felt_easy' | 'three_months' | null>(null);

  const completedSets = player?.log.length ?? 0;
  const dayNumber = player?.plan.dayNumber;

  async function onFinish() {
    setLoading(true);
    try {
      await finish(feltEasy);
      if (dayNumber != null) await markDayCompleted(dayNumber);

      if (cycleState && profile) {
        const suggestions = evaluateTriggers({
          feltEasy,
          levelStartedAt: cycleState.levelStartedAt,
          today: toISODate(new Date()),
        });
        const cycleRepo = getRepos().cycle;
        for (const s of suggestions) {
          const alreadyShown = await cycleRepo.hasLevelSuggestionBeenShown(userId, s.trigger);
          if (!alreadyShown) {
            await cycleRepo.recordLevelSuggestion(userId, s.trigger, s.suggestedAt);
            setSuggestion(s.trigger);
            return;
          }
        }
      }
      clearSession();
      router.replace('/(tabs)/home');
    } finally {
      setLoading(false);
    }
  }

  async function acceptLevelUp() {
    if (!profile) return;
    const newLevel = Math.min(3, (profile.level ?? 1) + 1);
    await update(userId, { level: newLevel });
    await getRepos().cycle.clearLevelSuggestions(userId);
    clearSession();
    router.replace('/(tabs)/home');
  }

  function dismissLevelUp() {
    clearSession();
    router.replace('/(tabs)/home');
  }

  if (suggestion) {
    return (
      <ScreenContainer>
        <Card style={{ marginTop: spacing.xxl }}>
          <Text style={[typography.h2, { color: palette.textPrimary }]}>¡Buen trabajo!</Text>
          <Text style={[typography.body, { color: palette.textSecondary, marginTop: spacing.sm }]}>
            {suggestion === 'felt_easy'
              ? 'Nos dijo que esta rutina le resultó fácil. ¿Quiere subir de nivel?'
              : 'Lleva un buen tiempo constante en este nivel. ¿Quiere subir de nivel?'}
          </Text>
          <View style={{ flexDirection: 'row', gap: spacing.md, marginTop: spacing.lg }}>
            <Button label="Subir de nivel" onPress={acceptLevelUp} />
            <Button label="Seguir igual" variant="ghost" onPress={dismissLevelUp} />
          </View>
        </Card>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <Text style={[typography.h1, { color: palette.textPrimary, marginTop: spacing.xxl, textAlign: 'center' }]}>
        Sesión completada
      </Text>
      <Text style={[typography.body, { color: palette.textSecondary, marginTop: spacing.sm, textAlign: 'center' }]}>
        {completedSets} series registradas.
      </Text>

      <Card style={{ marginTop: spacing.xl }}>
        <Text
          onPress={() => setFeltEasy((v) => !v)}
          style={[typography.bodyStrong, { color: feltEasy ? palette.highlight : palette.textPrimary }]}
        >
          {feltEasy ? '☑' : '☐'} Me resultó fácil
        </Text>
      </Card>

      <View style={{ marginTop: spacing.xl }}>
        <Button label="Finalizar" onPress={onFinish} loading={loading} />
      </View>
    </ScreenContainer>
  );
}
