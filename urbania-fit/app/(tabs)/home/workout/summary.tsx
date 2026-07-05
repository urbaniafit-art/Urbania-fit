import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { Button, ScreenContainer } from '@/components/ui';
import { getRepos } from '@/data/repositories';
import { evaluateTriggers, toISODate } from '@/engine';
import { useCatalog } from '@/hooks/useCatalog';
import { useCycleState } from '@/hooks/useCycleState';
import { useAuthStore } from '@/stores/authStore';
import { useProfileStore } from '@/stores/profileStore';
import { useSessionStore } from '@/stores/sessionStore';
import { useTheme } from '@/theme';

export default function SessionSummaryScreen() {
  const { palette, spacing, typography, radii } = useTheme();
  const router = useRouter();
  const userId = useAuthStore((s) => s.userId)!;
  const profile = useProfileStore((s) => s.profile);
  const update = useProfileStore((s) => s.update);
  const { catalog } = useCatalog();
  const { data: cycleState, markDayCompleted } = useCycleState(userId, catalog, profile);
  const player = useSessionStore((s) => s.player);
  const startedAtMs = useSessionStore((s) => s.startedAtMs);
  const finish = useSessionStore((s) => s.finish);
  const clearSession = useSessionStore((s) => s.clear);
  const [feltEasy, setFeltEasy] = useState(false);
  const [loading, setLoading] = useState(false);
  const [suggestion, setSuggestion] = useState<'felt_easy' | 'three_months' | null>(null);

  const completedSets = player?.log.length ?? 0;
  const exerciseCount = new Set(player?.log.map((l) => l.itemIndex) ?? []).size;
  const minutes = startedAtMs ? Math.max(1, Math.round((Date.now() - startedAtMs) / 60000)) : 0;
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

  return (
    <ScreenContainer>
      <View style={{ alignItems: 'center', marginTop: spacing.xxl, gap: spacing.md }}>
        <View
          style={{
            width: 96,
            height: 96,
            borderRadius: 48,
            backgroundColor: 'rgba(61,214,140,0.14)',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Ionicons name="checkmark" size={52} color={palette.success} />
        </View>
        <View style={{ alignItems: 'center', gap: 4 }}>
          <Text style={[typography.h2, { color: palette.textPrimary }]}>Sesión completada</Text>
          <Text style={[typography.body, { color: palette.textSecondary }]}>Buen trabajo. Sesión registrada.</Text>
        </View>
      </View>

      <View style={{ flexDirection: 'row', gap: spacing.sm, marginTop: spacing.xl }}>
        {[
          { value: String(minutes), label: 'minutos' },
          { value: String(exerciseCount), label: 'ejercicios' },
          { value: String(completedSets), label: 'series' },
        ].map((stat) => (
          <View
            key={stat.label}
            style={{
              flex: 1,
              backgroundColor: palette.surfaceCard,
              borderRadius: radii.lg,
              paddingVertical: spacing.md,
              alignItems: 'center',
              gap: 4,
            }}
          >
            <Text style={{ fontSize: 26, fontWeight: '800', color: palette.textPrimary }}>{stat.value}</Text>
            <Text style={{ fontSize: 12, color: palette.textSecondary }}>{stat.label}</Text>
          </View>
        ))}
      </View>

      {!suggestion ? (
        <Pressable
          onPress={() => setFeltEasy((v) => !v)}
          style={{
            marginTop: spacing.lg,
            backgroundColor: palette.surfaceCard,
            borderRadius: radii.xl,
            padding: spacing.lg,
            flexDirection: 'row',
            alignItems: 'center',
            gap: spacing.md,
          }}
        >
          <View
            style={{
              width: 32,
              height: 32,
              borderRadius: 10,
              borderWidth: 2,
              borderColor: palette.primary,
              backgroundColor: feltEasy ? palette.primaryDark : 'transparent',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {feltEasy ? <Ionicons name="checkmark" size={20} color={palette.highlight} /> : null}
          </View>
          <Text style={[typography.bodyStrong, { color: palette.textPrimary, flex: 1 }]}>Me resultó fácil</Text>
        </Pressable>
      ) : null}

      {suggestion ? (
        <View
          style={{
            marginTop: spacing.lg,
            backgroundColor: palette.surfaceCard,
            borderRadius: radii.xl,
            padding: spacing.lg,
            gap: spacing.md,
            borderWidth: 1,
            borderColor: palette.primary,
          }}
        >
          <View style={{ gap: 4 }}>
            <Text style={[typography.h3, { color: palette.textPrimary }]}>¿Subir de nivel?</Text>
            <Text style={[typography.caption, { color: palette.textSecondary, lineHeight: 20 }]}>
              {suggestion === 'felt_easy'
                ? 'Nos dijo que esta rutina le resultó fácil. Podemos ajustar su rutina al siguiente nivel.'
                : 'Lleva un buen tiempo constante en este nivel. Podemos ajustar su rutina al siguiente nivel.'}
            </Text>
          </View>
          <View style={{ flexDirection: 'row', gap: spacing.sm }}>
            <Pressable onPress={acceptLevelUp} style={{ flex: 1 }}>
              <LinearGradient
                colors={[palette.primary, palette.primaryDark]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={{ height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' }}
              >
                <Text style={{ fontSize: 15, fontWeight: '700', color: '#FFFFFF' }}>Aceptar</Text>
              </LinearGradient>
            </Pressable>
            <Pressable
              onPress={dismissLevelUp}
              style={{
                flex: 1,
                height: 48,
                borderRadius: 14,
                backgroundColor: palette.surface,
                borderWidth: 1,
                borderColor: palette.border,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Text style={{ fontSize: 15, fontWeight: '700', color: palette.textPrimary }}>Seguir igual</Text>
            </Pressable>
          </View>
        </View>
      ) : (
        <View style={{ marginTop: spacing.xl }}>
          <Button label="Finalizar" onPress={onFinish} loading={loading} />
        </View>
      )}
    </ScreenContainer>
  );
}
