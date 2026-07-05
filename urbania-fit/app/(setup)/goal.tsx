import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { View } from 'react-native';

import { SelectableCard } from '@/components/setup/SelectableCard';
import { SetupStepLayout } from '@/components/setup/SetupStepLayout';
import { strings } from '@/i18n/es';
import { useAuthStore } from '@/stores/authStore';
import { useProfileStore } from '@/stores/profileStore';
import { useTheme } from '@/theme';

const GOALS = [
  { id: 'perder_peso', label: strings.setup.goalLoseWeight },
  { id: 'ganar_musculo', label: strings.setup.goalGainMuscle },
  { id: 'mantenerse', label: strings.setup.goalMaintain },
  { id: 'resistencia', label: strings.setup.goalEndurance },
];

export default function GoalStepScreen() {
  const { spacing } = useTheme();
  const router = useRouter();
  const userId = useAuthStore((s) => s.userId)!;
  const currentGoal = useProfileStore((s) => s.profile?.goal ?? null);
  const update = useProfileStore((s) => s.update);
  const [goal, setGoal] = useState<string | null>(currentGoal);
  const [loading, setLoading] = useState(false);

  async function onContinue() {
    if (!goal) return;
    setLoading(true);
    try {
      await update(userId, { goal });
      router.push('/(setup)/activity-level');
    } finally {
      setLoading(false);
    }
  }

  return (
    <SetupStepLayout
      step={5}
      title={strings.setup.goalTitle}
      onContinue={onContinue}
      continueDisabled={!goal}
      continueLoading={loading}
    >
      <View style={{ gap: spacing.md }}>
        {GOALS.map((g) => (
          <SelectableCard key={g.id} label={g.label} selected={goal === g.id} onPress={() => setGoal(g.id)} />
        ))}
      </View>
    </SetupStepLayout>
  );
}
