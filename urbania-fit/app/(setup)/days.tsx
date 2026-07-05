import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { View } from 'react-native';

import { SelectableCard } from '@/components/setup/SelectableCard';
import { SetupStepLayout } from '@/components/setup/SetupStepLayout';
import { getRepos } from '@/data/repositories';
import { strings } from '@/i18n/es';
import { useAuthStore } from '@/stores/authStore';
import { useProfileStore } from '@/stores/profileStore';
import { useTheme } from '@/theme';

export default function DaysStepScreen() {
  const { spacing } = useTheme();
  const router = useRouter();
  const userId = useAuthStore((s) => s.userId)!;
  const trainingTypeId = useProfileStore((s) => s.profile?.trainingTypeId ?? null);
  const currentDays = useProfileStore((s) => s.profile?.daysPerWeek ?? null);
  const update = useProfileStore((s) => s.update);
  const [days, setDays] = useState<number | null>(currentDays);
  const [loading, setLoading] = useState(false);

  const { data: trainingType } = useQuery({
    queryKey: ['training-type', trainingTypeId],
    queryFn: () => getRepos().catalog.getTrainingTypeById(trainingTypeId!),
    enabled: !!trainingTypeId,
  });

  async function onContinue() {
    if (days == null || !trainingType) return;
    setLoading(true);
    try {
      await update(userId, { daysPerWeek: days });
      router.push(trainingType.hasLevels ? '/(setup)/level' : '/(setup)/equipment');
    } finally {
      setLoading(false);
    }
  }

  return (
    <SetupStepLayout
      step={8}
      title={strings.setup.daysTitle}
      onContinue={onContinue}
      continueDisabled={days == null}
      continueLoading={loading}
    >
      <View style={{ gap: spacing.md }}>
        {(trainingType?.daysOptions ?? []).map((d) => (
          <SelectableCard key={d} label={`${d} días`} selected={days === d} onPress={() => setDays(d)} />
        ))}
      </View>
    </SetupStepLayout>
  );
}
