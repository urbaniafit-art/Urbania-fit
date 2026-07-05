import { useRouter } from 'expo-router';
import React, { useState } from 'react';

import { SetupStepLayout } from '@/components/setup/SetupStepLayout';
import { TextField } from '@/components/ui';
import { strings } from '@/i18n/es';
import { useAuthStore } from '@/stores/authStore';
import { useProfileStore } from '@/stores/profileStore';

export default function AgeStepScreen() {
  const router = useRouter();
  const userId = useAuthStore((s) => s.userId)!;
  const currentAge = useProfileStore((s) => s.profile?.age ?? null);
  const update = useProfileStore((s) => s.update);
  const [age, setAge] = useState(currentAge ? String(currentAge) : '');
  const [loading, setLoading] = useState(false);

  const parsed = parseInt(age, 10);
  const isValid = !Number.isNaN(parsed) && parsed >= 10 && parsed <= 100;

  async function onContinue() {
    if (!isValid) return;
    setLoading(true);
    try {
      await update(userId, { age: parsed });
      router.push('/(setup)/weight');
    } finally {
      setLoading(false);
    }
  }

  return (
    <SetupStepLayout
      step={2}
      title={strings.setup.ageTitle}
      onContinue={onContinue}
      continueDisabled={!isValid}
      continueLoading={loading}
    >
      <TextField value={age} onChangeText={setAge} keyboardType="number-pad" placeholder="25" maxLength={3} />
    </SetupStepLayout>
  );
}
