import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { Button, ScreenContainer, TextField } from '@/components/ui';
import { useNow } from '@/hooks/useNow';
import { useAuthStore } from '@/stores/authStore';
import { useSessionStore } from '@/stores/sessionStore';
import { useTheme } from '@/theme';

function PlayerHeader({ progress, label }: { progress: number; label: string }) {
  const { palette, spacing } = useTheme();
  const router = useRouter();

  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
      <Pressable
        onPress={() => router.replace('/(tabs)/home')}
        style={{
          width: 44,
          height: 44,
          borderRadius: 22,
          backgroundColor: palette.surface,
          borderWidth: 1,
          borderColor: palette.border,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Ionicons name="close" size={22} color={palette.highlight} />
      </Pressable>
      <View style={{ flex: 1, gap: 6 }}>
        <View style={{ height: 6, borderRadius: 3, backgroundColor: palette.border, overflow: 'hidden' }}>
          <View
            style={{
              width: `${Math.min(100, Math.max(0, progress) * 100)}%`,
              height: '100%',
              backgroundColor: palette.highlight,
            }}
          />
        </View>
        <Text style={{ fontSize: 13, color: palette.textSecondary, textAlign: 'center' }}>{label}</Text>
      </View>
      <View style={{ width: 44 }} />
    </View>
  );
}

function RestingView({ restEndsAt, paused }: { restEndsAt: number; paused: boolean }) {
  const { palette, spacing, typography } = useTheme();
  const player = useSessionStore((s) => s.player)!;
  const dispatch = useSessionStore((s) => s.dispatch);
  const now = useNow(!paused);
  const remainingMs = Math.max(0, restEndsAt - now);
  const remainingSeconds = Math.ceil(remainingMs / 1000);

  const restStep = player.traversal[player.position];
  const totalSeconds = restStep?.kind === 'rest' ? restStep.seconds : remainingSeconds;
  const nextStep = player.traversal[player.position + 1];
  const nextItem = nextStep?.kind === 'set' ? player.plan.items[nextStep.itemIndex] : null;
  const nextSet = nextStep?.kind === 'set' && nextItem ? nextItem.sets[nextStep.setIndex] : null;

  useEffect(() => {
    if (!paused && remainingMs <= 0) {
      dispatch({ type: 'REST_FINISHED' });
    }
  }, [paused, remainingMs, dispatch]);

  const radius = 112;
  const circumference = 2 * Math.PI * radius;
  const progress = totalSeconds > 0 ? remainingSeconds / totalSeconds : 0;
  const dashOffset = circumference * (1 - progress);

  function formatTime(s: number) {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, '0')}`;
  }

  return (
    <View style={{ flex: 1 }}>
      <PlayerHeader
        progress={(player.position + 1) / Math.max(1, player.traversal.length)}
        label={
          nextItem
            ? `Descanso · luego Serie ${nextSet ? nextSet.setNumber : ''} de ${nextItem.sets.length}`
            : 'Descanso'
        }
      />

      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.lg }}>
        <Text style={[typography.h3, { color: palette.textPrimary }]}>Descanso</Text>

        <View style={{ width: 250, height: 250, alignItems: 'center', justifyContent: 'center' }}>
          <Svg width={250} height={250} style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}>
            <Circle cx={125} cy={125} r={radius} stroke={palette.border} strokeWidth={12} fill="none" />
            <Circle
              cx={125}
              cy={125}
              r={radius}
              stroke={palette.highlight}
              strokeWidth={12}
              fill="none"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
            />
          </Svg>
          <View style={{ alignItems: 'center' }}>
            <Text style={[typography.numTimer, { color: palette.textPrimary }]}>{formatTime(remainingSeconds)}</Text>
            <Text style={[typography.caption, { color: palette.textSecondary }]}>de {formatTime(totalSeconds)} min</Text>
          </View>
        </View>

        {nextItem ? (
          <View
            style={{
              width: '100%',
              backgroundColor: palette.surfaceCard,
              borderRadius: 18,
              padding: spacing.md,
              flexDirection: 'row',
              alignItems: 'center',
              gap: spacing.md,
            }}
          >
            <View
              style={{
                width: 44,
                height: 44,
                borderRadius: 12,
                backgroundColor: palette.primaryDark,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Ionicons name="barbell-outline" size={22} color={palette.highlight} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[typography.caption, { color: palette.textSecondary }]}>Siguiente</Text>
              <Text style={[typography.bodyStrong, { color: palette.textPrimary }]}>
                {nextItem.exercise.name}
                {nextSet ? ` · Serie ${nextSet.setNumber} de ${nextItem.sets.length}` : ''}
              </Text>
            </View>
          </View>
        ) : null}
      </View>

      <View style={{ gap: spacing.md }}>
        <Pressable
          onPress={() => dispatch({ type: paused ? 'RESUME' : 'PAUSE' })}
          style={{
            height: 60,
            borderRadius: 18,
            borderWidth: 1.5,
            borderColor: palette.primary,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: spacing.xs,
          }}
        >
          <Ionicons name={paused ? 'play' : 'pause'} size={20} color={palette.highlight} />
          <Text style={[typography.bodyStrong, { color: palette.highlight }]}>{paused ? 'Reanudar' : 'Pausar'}</Text>
        </Pressable>
        <Button label="Saltar descanso" variant="ghost" onPress={() => dispatch({ type: 'SKIP_REST' })} />
      </View>
    </View>
  );
}

function SetView() {
  const { palette, spacing, typography, radii } = useTheme();
  const router = useRouter();
  const player = useSessionStore((s) => s.player)!;
  const dispatch = useSessionStore((s) => s.dispatch);
  const [reps, setReps] = useState('');
  const [weight, setWeight] = useState('');

  const step = player.traversal[player.position];
  if (!step || step.kind !== 'set') return null;
  const item = player.plan.items[step.itemIndex];
  const set = item.sets[step.setIndex];

  const exerciseNumber =
    new Set(
      player.traversal.slice(0, player.position + 1).flatMap((s) => (s.kind === 'set' ? [s.itemIndex] : []))
    ).size;
  const totalExercises = new Set(player.plan.items.map((_, i) => i)).size;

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
    <View style={{ flex: 1 }}>
      <PlayerHeader
        progress={(player.position + 1) / Math.max(1, player.traversal.length)}
        label={`Ejercicio ${exerciseNumber} de ${totalExercises}`}
      />

      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.xs }}>
        <Text style={[typography.h2, { color: palette.textPrimary, textAlign: 'center' }]}>{item.exercise.name}</Text>
        <View
          style={{
            backgroundColor: palette.surface,
            borderWidth: 1,
            borderColor: palette.border,
            borderRadius: radii.pill,
            paddingVertical: 6,
            paddingHorizontal: 16,
            marginTop: spacing.xs,
          }}
        >
          <Text style={[typography.bodyStrong, { color: palette.highlight, fontSize: 16 }]}>
            {item.role === 'complemento' ? 'Complemento' : 'Serie'} {set.setNumber} de {item.sets.length}
          </Text>
        </View>

        {set.note ? (
          <Text style={[typography.caption, { color: palette.highlight, textAlign: 'center', marginTop: spacing.sm }]}>
            {set.note}
          </Text>
        ) : null}

        <View style={{ alignItems: 'center', marginTop: spacing.lg }}>
          <Text style={[typography.numXL, { color: palette.textPrimary }]}>{set.targetReps}</Text>
          <Text style={[typography.caption, { color: palette.textSecondary, marginTop: spacing.xs }]}>
            {set.kind === 'dropset' ? 'dropset' : 'repeticiones'}
          </Text>
        </View>
      </View>

      <View style={{ gap: spacing.md }}>
        <View style={{ flexDirection: 'row', gap: spacing.md }}>
          <View style={{ flex: 1 }}>
            <TextField label="Reps" value={reps} onChangeText={setReps} keyboardType="number-pad" placeholder="10" />
          </View>
          <View style={{ flex: 1 }}>
            <TextField label="Peso (kg)" value={weight} onChangeText={setWeight} keyboardType="decimal-pad" placeholder="20" />
          </View>
        </View>

        <Pressable onPress={onComplete}>
          <LinearGradient
            colors={[palette.primary, palette.primaryDark]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{
              height: 68,
              borderRadius: radii.xl,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: spacing.sm,
            }}
          >
            <Ionicons name="checkmark-circle" size={24} color="#FFFFFF" />
            <Text style={{ fontSize: 19, fontWeight: '700', color: '#FFFFFF' }}>Serie completada</Text>
          </LinearGradient>
        </Pressable>

        <View style={{ flexDirection: 'row', gap: spacing.md }}>
          <Pressable
            onPress={() => router.push({ pathname: '/(tabs)/home/workout/variants', params: { itemIndex: String(step.itemIndex) } })}
            style={{
              flex: 1,
              height: 48,
              borderRadius: 14,
              backgroundColor: palette.surface,
              borderWidth: 1,
              borderColor: palette.border,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
            }}
          >
            <Ionicons name="swap-horizontal-outline" size={18} color={palette.accent} />
            <Text style={{ fontSize: 15, fontWeight: '600', color: palette.accent }}>Sustituir ejercicio</Text>
          </Pressable>
          <Pressable
            onPress={() => dispatch({ type: 'SKIP_EXERCISE', itemIndex: step.itemIndex })}
            style={{
              flex: 1,
              height: 48,
              borderRadius: 14,
              backgroundColor: palette.surface,
              borderWidth: 1,
              borderColor: palette.border,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
            }}
          >
            <Ionicons name="play-skip-forward-outline" size={18} color={palette.accent} />
            <Text style={{ fontSize: 15, fontWeight: '600', color: palette.accent }}>Saltar ejercicio</Text>
          </Pressable>
        </View>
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
    <View style={{ flex: 1 }}>
      <PlayerHeader
        progress={(player.warmupStepIndex + 1) / Math.max(1, player.plan.warmup.length)}
        label="Antes de empezar"
      />

      <View style={{ flex: 1, gap: spacing.xl, paddingTop: spacing.lg }}>
        <View style={{ alignItems: 'center', gap: spacing.sm }}>
          <View
            style={{
              width: 88,
              height: 88,
              borderRadius: 44,
              backgroundColor: palette.surfaceCard,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Ionicons name="walk-outline" size={44} color={palette.highlight} />
          </View>
          <Text style={[typography.h2, { color: palette.textPrimary, marginTop: spacing.xs }]}>Calentamiento</Text>
          <View
            style={{
              backgroundColor: palette.surface,
              borderWidth: 1,
              borderColor: palette.border,
              borderRadius: 999,
              paddingVertical: 5,
              paddingHorizontal: 14,
            }}
          >
            <Text style={{ fontSize: 14, color: palette.textSecondary }}>{step.durationOrReps}</Text>
          </View>
        </View>

        <View style={{ backgroundColor: palette.surfaceCard, borderRadius: 20, padding: spacing.lg }}>
          <View style={{ flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start' }}>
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
              <Text style={{ fontSize: 15, fontWeight: '700', color: palette.highlight }}>
                {player.warmupStepIndex + 1}
              </Text>
            </View>
            <Text style={[typography.body, { color: palette.textPrimary, flex: 1, lineHeight: 24 }]}>
              {step.description}
            </Text>
          </View>
        </View>
      </View>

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
    <ScreenContainer scroll={false}>
      {player.phase === 'warmup' ? <WarmupView /> : null}
      {player.phase === 'set' ? <SetView /> : null}
      {player.phase === 'resting' && player.restEndsAt !== null ? (
        <RestingView restEndsAt={player.restEndsAt} paused={player.paused} />
      ) : null}
    </ScreenContainer>
  );
}
