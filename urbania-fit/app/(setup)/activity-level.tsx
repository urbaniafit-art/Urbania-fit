import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { View } from 'react-native';

import { SelectableCard } from '@/components/setup/SelectableCard';
import { SetupStepLayout } from '@/components/setup/SetupStepLayout';
import { strings } from '@/i18n/es';
import { useAuthStore } from '@/stores/authStore';
import { useProfileStore } from '@/stores/profileStore';
import { useTheme } from '@/theme';

const LEVELS = [
  { id: 'sedentario', label: strings.setup.activitySedentary },
  { id: 'ligero', label: strings.setup.activityLight },
  { id: 'moderado', label: strings.setup.activityModerate },
  { id: 'alto', label: strings.setup.activityHigh },
];

export default function ActivityLevelStepScreen() {
  const { spacing } = useTheme();
  const router = useRouter();
  const userId = useAuthStore((s) => s.userId)!;
  const currentLevel = useProfileStore((s) => s.profile?.activityLevel ?? null);
  const update = useProfileStore((s) => s.update);
  const [level, setLevel] = useState<string | null>(currentLevel);
  const [loading, setLoading] = useState(false);

  async function onContinue() {
    if (!level) return;
    setLoading(true);
    try {
      await update(userId, { activityLevel: level });
      router.push('/(setup)/training-type');
    } finally {
      setLoading(false);
    }
  }

  return (
    <SetupStepLayout
      step={6}
      title={strings.setup.activityTitle}
      onContinue={onContinue}
      continueDisabled={!level}
      continueLoading={loading}
    >
      <View style={{ gap: spacing.md }}>
        {LEVELS.map((l) => (
          <SelectableCard key={l.id} label={l.label} selected={level === l.id} onPress={() => setLevel(l.id)} />
        ))}
      </View>
    </SetupStepLayout>
  );
}
