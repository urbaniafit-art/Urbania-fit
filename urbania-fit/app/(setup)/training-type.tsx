import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { View } from 'react-native';

import { SelectableCard } from '@/components/setup/SelectableCard';
import { SetupStepLayout } from '@/components/setup/SetupStepLayout';
import { getRepos } from '@/data/repositories';
import { strings } from '@/i18n/es';
import { useAuthStore } from '@/stores/authStore';
import { useProfileStore } from '@/stores/profileStore';
import { useTheme } from '@/theme';

export default function TrainingTypeStepScreen() {
  const { spacing } = useTheme();
  const router = useRouter();
  const userId = useAuthStore((s) => s.userId)!;
  const currentTrainingTypeId = useProfileStore((s) => s.profile?.trainingTypeId ?? null);
  const update = useProfileStore((s) => s.update);
  const [loading, setLoading] = useState(false);

  const { data: trainingTypes = [] } = useQuery({
    queryKey: ['training-types'],
    queryFn: () => getRepos().catalog.listTrainingTypes(),
  });

  const topLevel = useMemo(() => trainingTypes.filter((t) => !t.parentId), [trainingTypes]);
  const childrenOf = (parentId: string) => trainingTypes.filter((t) => t.parentId === parentId);

  const initialLeaf = trainingTypes.find((t) => t.id === currentTrainingTypeId);
  const [topChoice, setTopChoice] = useState<string | null>(
    initialLeaf ? initialLeaf.parentId ?? initialLeaf.id : null
  );
  const [leafChoice, setLeafChoice] = useState<string | null>(currentTrainingTypeId);

  function selectTop(id: string) {
    setTopChoice(id);
    const children = childrenOf(id);
    setLeafChoice(children.length === 0 ? id : null);
  }

  async function onContinue() {
    if (!leafChoice) return;
    setLoading(true);
    try {
      await update(userId, { trainingTypeId: leafChoice, daysPerWeek: null, level: null });
      router.push('/(setup)/days');
    } finally {
      setLoading(false);
    }
  }

  return (
    <SetupStepLayout
      step={7}
      title={strings.setup.trainingTypeTitle}
      onContinue={onContinue}
      continueDisabled={!leafChoice}
      continueLoading={loading}
    >
      <View style={{ gap: spacing.md }}>
        {topLevel.map((t) => (
          <View key={t.id} style={{ gap: spacing.sm }}>
            <SelectableCard label={t.name} selected={topChoice === t.id} onPress={() => selectTop(t.id)} />
            {topChoice === t.id && childrenOf(t.id).length > 0 ? (
              <View style={{ gap: spacing.sm, paddingLeft: spacing.lg }}>
                {childrenOf(t.id).map((child) => (
                  <SelectableCard
                    key={child.id}
                    label={child.contentPending ? `${child.name} (próximamente)` : child.name}
                    selected={leafChoice === child.id}
                    onPress={() => !child.contentPending && setLeafChoice(child.id)}
                  />
                ))}
              </View>
            ) : null}
          </View>
        ))}
      </View>
    </SetupStepLayout>
  );
}
