import { useRouter } from 'expo-router';
import React, { useState } from 'react';

import { SetupStepLayout } from '@/components/setup/SetupStepLayout';
import { TextField } from '@/components/ui';
import { strings } from '@/i18n/es';
import { useAuthStore } from '@/stores/authStore';
import { useProfileStore } from '@/stores/profileStore';

export default function HeightStepScreen() {
  const router = useRouter();
  const userId = useAuthStore((s) => s.userId)!;
  const currentHeight = useProfileStore((s) => s.profile?.heightCm ?? null);
  const update = useProfileStore((s) => s.update);
  const [height, setHeight] = useState(currentHeight ? String(currentHeight) : '');
  const [loading, setLoading] = useState(false);

  const parsed = parseFloat(height.replace(',', '.'));
  const isValid = !Number.isNaN(parsed) && parsed >= 100 && parsed <= 250;

  async function onContinue() {
    if (!isValid) return;
    setLoading(true);
    try {
      await update(userId, { heightCm: parsed });
      router.push('/(setup)/goal');
    } finally {
      setLoading(false);
    }
  }

  return (
    <SetupStepLayout
      step={4}
      title={`${strings.setup.heightTitle} (${strings.setup.heightUnit})`}
      onContinue={onContinue}
      continueDisabled={!isValid}
      continueLoading={loading}
    >
      <TextField value={height} onChangeText={setHeight} keyboardType="decimal-pad" placeholder="170" maxLength={5} />
    </SetupStepLayout>
  );
}
