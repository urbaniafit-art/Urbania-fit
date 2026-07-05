import { useQuery } from '@tanstack/react-query';
import React, { useMemo } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { BarChart } from 'react-native-gifted-charts';

import { Card, ErrorState, ScreenContainer } from '@/components/ui';
import { getRepos } from '@/data/repositories';
import { useAuthStore } from '@/stores/authStore';
import { useTheme } from '@/theme';

function isoWeekLabel(dateISO: string): string {
  const d = new Date(dateISO);
  const onejan = new Date(d.getFullYear(), 0, 1);
  const week = Math.ceil(((d.getTime() - onejan.getTime()) / 86400000 + onejan.getDay() + 1) / 7);
  return `S${week}`;
}

export default function ProgressScreen() {
  const { palette, spacing, typography, radii } = useTheme();
  const userId = useAuthStore((s) => s.userId)!;

  const { data: history, isLoading, error, refetch } = useQuery({
    queryKey: ['workout-history', userId],
    queryFn: () => getRepos().session.listHistory(userId, 100),
  });

  const completed = useMemo(() => (history ?? []).filter((h) => h.status === 'completed'), [history]);

  const weeklyData = useMemo(() => {
    const counts = new Map<string, number>();
    for (const session of completed) {
      const label = isoWeekLabel(session.startedAt);
      counts.set(label, (counts.get(label) ?? 0) + 1);
    }
    const entries = Array.from(counts.entries()).slice(-8);
    return entries.map(([label, value]) => ({ value, label, frontColor: palette.primary }));
  }, [completed, palette.primary]);

  const totalMinutes = useMemo(
    () => Math.round(completed.reduce((acc, h) => acc + (h.durationSeconds ?? 0), 0) / 60),
    [completed]
  );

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
        <ErrorState onRetry={refetch} />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <Text style={[typography.h1, { color: palette.textPrimary, marginTop: spacing.xl }]}>Progreso</Text>

      <View style={{ flexDirection: 'row', gap: spacing.md, marginTop: spacing.lg }}>
        <Card style={{ flex: 1 }}>
          <Text style={[typography.label, { color: palette.textSecondary }]}>ENTRENAMIENTOS</Text>
          <Text style={[typography.h2, { color: palette.textPrimary, marginTop: spacing.xs }]}>{completed.length}</Text>
        </Card>
        <Card style={{ flex: 1 }}>
          <Text style={[typography.label, { color: palette.textSecondary }]}>MINUTOS TOTALES</Text>
          <Text style={[typography.h2, { color: palette.textPrimary, marginTop: spacing.xs }]}>{totalMinutes}</Text>
        </Card>
      </View>

      {weeklyData.length > 0 ? (
        <Card style={{ marginTop: spacing.lg }}>
          <Text style={[typography.label, { color: palette.textSecondary, marginBottom: spacing.md }]}>
            SESIONES POR SEMANA
          </Text>
          <BarChart
            data={weeklyData}
            barWidth={20}
            spacing={20}
            roundedTop
            frontColor={palette.primary}
            yAxisTextStyle={{ color: palette.textSecondary }}
            xAxisLabelTextStyle={{ color: palette.textSecondary }}
            noOfSections={4}
          />
        </Card>
      ) : null}

      <Text style={[typography.label, { color: palette.textSecondary, marginTop: spacing.xl, marginBottom: spacing.sm }]}>
        HISTORIAL
      </Text>
      <View style={{ gap: spacing.sm }}>
        {(history ?? []).map((session) => (
          <Card key={session.id} style={{ borderRadius: radii.md }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={[typography.bodyStrong, { color: palette.textPrimary }]}>
                Día {session.dayNumber} · {session.focus}
              </Text>
              <Text style={[typography.caption, { color: palette.textSecondary }]}>{session.status}</Text>
            </View>
            <Text style={[typography.caption, { color: palette.textSecondary, marginTop: 4 }]}>
              {new Date(session.startedAt).toLocaleDateString()}
              {session.durationSeconds ? ` · ${Math.round(session.durationSeconds / 60)} min` : ''}
            </Text>
          </Card>
        ))}
        {(history ?? []).length === 0 ? (
          <Text style={[typography.body, { color: palette.textSecondary }]}>Todavía no entrenó ninguna sesión.</Text>
        ) : null}
      </View>
    </ScreenContainer>
  );
}
