import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';

import { Button, Card, ScreenContainer, TextField } from '@/components/ui';
import { useNow } from '@/hooks/useNow';
import { useAuthStore } from '@/stores/authStore';
import { useSessionStore } from '@/stores/sessionStore';
import { useTheme } from '@/theme';

function RestingView({ restEndsAt, paused }: { restEndsAt: number; paused: boolean }) {
  const { palette, spacing, typography } = useTheme();
  const dispatch = useSessionStore((s) => s.dispatch);
  const now = useNow(!paused);
  const remainingMs = Math.max(0, restEndsAt - now);
  const remainingSeconds = Math.ceil(remainingMs / 1000);

  useEffect(() => {
    if (!paused && remainingMs <= 0) {
      dispatch({ type: 'REST_FINISHED' });
    }
  }, [paused, remainingMs, dispatch]);

  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.xl }}>
      <Text style={[typography.label, { color: palette.textSecondary }]}>DESCANSO</Text>
      <Text style={{ fontSize: 64, fontWeight: '700', color: palette.highlight }}>{remainingSeconds}</Text>
      <View style={{ flexDirection: 'row', gap: spacing.md }}>
        <Button
          label={paused ? 'Reanudar' : 'Pausar'}
          variant="secondary"
          onPress={() => dispatch({ type: paused ? 'RESUME' : 'PAUSE' })}
        />
        <Button label="Saltar descanso" variant="ghost" onPress={() => dispatch({ type: 'SKIP_REST' })} />
      </View>
    </View>
  );
}

function SetView() {
  const { palette, spacing, typography } = useTheme();
  const router = useRouter();
  const player = useSessionStore((s) => s.player)!;
  const dispatch = useSessionStore((s) => s.dispatch);
  const [reps, setReps] = useState('');
  const [weight, setWeight] = useState('');

  const step = player.traversal[player.position];
  if (!step || step.kind !== 'set') return null;
  const item = player.plan.items[step.itemIndex];
  const set = item.sets[step.setIndex];

  function onComplete() {
    dispatch({
      type: 'SET_DONE',
      repsDone: reps ? parseInt(reps, 10) : null,
      weightKg: weight ? parseFloat(weight.replace(',', '.')) : null,
    });
    setReps('');
    setWeight('');
  }

  return (
    <View style={{ flex: 1, gap: spacing.lg }}>
      <View>
        <Text style={[typography.label, { color: palette.textSecondary }]}>
          {item.role === 'complemento' ? 'COMPLEMENTO' : 'SERIE'} {set.setNumber}
          {set.kind === 'dropset' ? ' · DROPSET' : ''}
        </Text>
        <Text style={[typography.h1, { color: palette.textPrimary, marginTop: spacing.xs }]}>{item.exercise.name}</Text>
        <Text style={[typography.body, { color: palette.textSecondary, marginTop: spacing.xs }]}>
          Objetivo: {set.targetReps}
        </Text>
        {set.note ? (
          <Card style={{ marginTop: spacing.md }}>
            <Text style={[typography.caption, { color: palette.highlight }]}>{set.note}</Text>
          </Card>
        ) : null}
      </View>

      <View style={{ flexDirection: 'row', gap: spacing.md }}>
        <View style={{ flex: 1 }}>
          <TextField label="Reps" value={reps} onChangeText={setReps} keyboardType="number-pad" placeholder="10" />
        </View>
        <View style={{ flex: 1 }}>
          <TextField label="Peso (kg)" value={weight} onChangeText={setWeight} keyboardType="decimal-pad" placeholder="20" />
        </View>
      </View>

      <Button label="Completar serie" onPress={onComplete} />

      <View style={{ flexDirection: 'row', gap: spacing.md, marginTop: spacing.md }}>
        <Button
          label="Sustituir"
          variant="ghost"
          onPress={() => router.push({ pathname: '/(tabs)/home/workout/variants', params: { itemIndex: String(step.itemIndex) } })}
        />
        <Button label="Saltar ejercicio" variant="ghost" onPress={() => dispatch({ type: 'SKIP_EXERCISE', itemIndex: step.itemIndex })} />
      </View>
    </View>
  );
}

function WarmupView() {
  const { palette, spacing, typography } = useTheme();
  const player = useSessionStore((s) => s.player)!;
  const dispatch = useSessionStore((s) => s.dispatch);
  const step = player.plan.warmup[player.warmupStepIndex];

  return (
    <View style={{ flex: 1, justifyContent: 'center', gap: spacing.xl }}>
      <Text style={[typography.label, { color: palette.textSecondary, textAlign: 'center' }]}>CALENTAMIENTO</Text>
      <Text style={[typography.h1, { color: palette.textPrimary, textAlign: 'center' }]}>{step.description}</Text>
      <Text style={[typography.body, { color: palette.highlight, textAlign: 'center' }]}>{step.durationOrReps}</Text>
      <Button label="Listo" onPress={() => dispatch({ type: 'WARMUP_STEP_DONE' })} />
    </View>
  );
}

export default function SessionPlayerScreen() {
  const { palette } = useTheme();
  const router = useRouter();
  const userId = useAuthStore((s) => s.userId)!;
  const player = useSessionStore((s) => s.player);
  const resume = useSessionStore((s) => s.resume);
  const [checkedResume, setCheckedResume] = useState(false);

  useEffect(() => {
    if (player) {
      setCheckedResume(true);
      return;
    }
    (async () => {
      await resume(userId);
      setCheckedResume(true);
    })();
  }, [player, resume, userId]);

  useEffect(() => {
    if (player?.phase === 'summary') {
      router.replace('/(tabs)/home/workout/summary');
    }
    if (player?.phase === 'finished' || player?.phase === 'abandoned') {
      router.replace('/(tabs)/home');
    }
  }, [player?.phase, router]);

  if (!checkedResume) {
    return (
      <ScreenContainer scroll={false}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator color={palette.primary} />
        </View>
      </ScreenContainer>
    );
  }

  if (!player) {
    return (
      <ScreenContainer>
        <Text style={{ color: palette.textPrimary, marginTop: 40 }}>No hay una sesión activa.</Text>
        <Button label="Volver" onPress={() => router.replace('/(tabs)/home')} />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer scroll={player.phase !== 'resting'}>
      {player.phase === 'warmup' ? <WarmupView /> : null}
      {player.phase === 'set' ? <SetView /> : null}
      {player.phase === 'resting' && player.restEndsAt !== null ? (
        <RestingView restEndsAt={player.restEndsAt} paused={player.paused} />
      ) : null}
    </ScreenContainer>
  );
}
