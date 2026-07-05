import { useRouter } from 'expo-router';
import React, { useState } from 'react';

import { SetupStepLayout } from '@/components/setup/SetupStepLayout';
import { TextField } from '@/components/ui';
import { strings } from '@/i18n/es';
import { useAuthStore } from '@/stores/authStore';
import { useProfileStore } from '@/stores/profileStore';

export default function WeightStepScreen() {
  const router = useRouter();
  const userId = useAuthStore((s) => s.userId)!;
  const currentWeight = useProfileStore((s) => s.profile?.weightKg ?? null);
  const update = useProfileStore((s) => s.update);
  const [weight, setWeight] = useState(currentWeight ? String(currentWeight) : '');
  const [loading, setLoading] = useState(false);

  const parsed = parseFloat(weight.replace(',', '.'));
  const isValid = !Number.isNaN(parsed) && parsed >= 25 && parsed <= 300;

  async function onContinue() {
    if (!isValid) return;
    setLoading(true);
    try {
      await update(userId, { weightKg: parsed });
      router.push('/(setup)/height');
    } finally {
      setLoading(false);
    }
  }

  return (
    <SetupStepLayout
      step={3}
      title={`${strings.setup.weightTitle} (${strings.setup.weightUnit})`}
      onContinue={onContinue}
      continueDisabled={!isValid}
      continueLoading={loading}
    >
      <TextField value={weight} onChangeText={setWeight} keyboardType="decimal-pad" placeholder="70" maxLength={5} />
    </SetupStepLayout>
  );
}
