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
  { id: 1, label: strings.setup.level1 },
  { id: 2, label: strings.setup.level2 },
  { id: 3, label: strings.setup.level3 },
];

export default function LevelStepScreen() {
  const { spacing } = useTheme();
  const router = useRouter();
  const userId = useAuthStore((s) => s.userId)!;
  const currentLevel = useProfileStore((s) => s.profile?.level ?? null);
  const update = useProfileStore((s) => s.update);
  const [level, setLevel] = useState<number | null>(currentLevel);
  const [loading, setLoading] = useState(false);

  async function onContinue() {
    if (level == null) return;
    setLoading(true);
    try {
      await update(userId, { level });
      router.push('/(setup)/equipment');
    } finally {
      setLoading(false);
    }
  }

  return (
    <SetupStepLayout
      step={9}
      title={strings.setup.levelTitle}
      onContinue={onContinue}
      continueDisabled={level == null}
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
