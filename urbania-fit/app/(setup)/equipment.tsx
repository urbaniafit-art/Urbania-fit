import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { View } from 'react-native';

import { SetupStepLayout } from '@/components/setup/SetupStepLayout';
import { ToggleChip } from '@/components/setup/ToggleChip';
import { getRepos } from '@/data/repositories';
import { strings } from '@/i18n/es';
import { useAuthStore } from '@/stores/authStore';
import { useProfileStore } from '@/stores/profileStore';
import { useTheme } from '@/theme';

export default function EquipmentStepScreen() {
  const { spacing } = useTheme();
  const router = useRouter();
  const userId = useAuthStore((s) => s.userId)!;
  const trainingTypeId = useProfileStore((s) => s.profile?.trainingTypeId ?? null);
  const currentEquipment = useProfileStore((s) => s.equipment);
  const setEquipment = useProfileStore((s) => s.setEquipment);
  const [selected, setSelected] = useState<Set<string>>(new Set(currentEquipment));
  const [loading, setLoading] = useState(false);

  const { data: catalog } = useQuery({
    queryKey: ['catalog-for-equipment'],
    queryFn: () => getRepos().catalog.loadCatalog(),
  });

  const options = useMemo(() => {
    const all = catalog?.equipmentTypes ?? [];
    return trainingTypeId === 'gym' ? all : all.filter((e) => e.category === 'general');
  }, [catalog, trainingTypeId]);

  function toggle(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function onContinue() {
    setLoading(true);
    try {
      await setEquipment(userId, Array.from(selected));
      router.push('/(setup)/injuries');
    } finally {
      setLoading(false);
    }
  }

  return (
    <SetupStepLayout
      step={10}
      title={strings.setup.equipmentTitle}
      body={strings.setup.equipmentBody}
      onContinue={onContinue}
      continueDisabled={selected.size === 0}
      continueLoading={loading}
    >
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
        {options.map((eq) => (
          <ToggleChip key={eq.id} label={eq.name} selected={selected.has(eq.id)} onPress={() => toggle(eq.id)} />
        ))}
      </View>
    </SetupStepLayout>
  );
}
