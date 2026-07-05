import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { View } from 'react-native';

import { SelectableCard } from '@/components/setup/SelectableCard';
import { SetupStepLayout } from '@/components/setup/SetupStepLayout';
import type { Gender } from '@/theme';
import { strings } from '@/i18n/es';
import { useAuthStore } from '@/stores/authStore';
import { useProfileStore } from '@/stores/profileStore';
import { useTheme } from '@/theme';

export default function GenderStepScreen() {
  const { spacing } = useTheme();
  const router = useRouter();
  const userId = useAuthStore((s) => s.userId)!;
  const currentGender = useProfileStore((s) => s.profile?.gender ?? null);
  const update = useProfileStore((s) => s.update);
  const [gender, setGender] = useState<Gender | null>(currentGender);
  const [loading, setLoading] = useState(false);

  async function onContinue() {
    if (!gender) return;
    setLoading(true);
    try {
      await update(userId, { gender });
      router.push('/(setup)/age');
    } finally {
      setLoading(false);
    }
  }

  return (
    <SetupStepLayout
      title={strings.setup.genderTitle}
      body={strings.setup.genderBody}
      onContinue={onContinue}
      continueDisabled={!gender}
      continueLoading={loading}
      showBack={false}
    >
      <View style={{ gap: spacing.md }}>
        <SelectableCard label={strings.setup.female} selected={gender === 'femenino'} onPress={() => setGender('femenino')} />
        <SelectableCard label={strings.setup.male} selected={gender === 'masculino'} onPress={() => setGender('masculino')} />
      </View>
    </SetupStepLayout>
  );
}
