import { useRouter } from 'expo-router';
import React, { useState } from 'react';

import { SetupStepLayout } from '@/components/setup/SetupStepLayout';
import { TextField } from '@/components/ui';
import { strings } from '@/i18n/es';
import { useAuthStore } from '@/stores/authStore';
import { useProfileStore } from '@/stores/profileStore';

export default function FillProfileStepScreen() {
  const router = useRouter();
  const userId = useAuthStore((s) => s.userId)!;
  const update = useProfileStore((s) => s.update);
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);

  async function onFinish() {
    setLoading(true);
    try {
      await update(userId, { setupCompletedAt: new Date().toISOString() });
      router.replace('/(tabs)/home');
    } finally {
      setLoading(false);
    }
  }

  return (
    <SetupStepLayout
      step={12}
      title={strings.setup.fillProfileTitle}
      onContinue={onFinish}
      continueLabel={strings.setup.finishSetup}
      continueLoading={loading}
    >
      <TextField label={strings.auth.name} value={name} onChangeText={setName} placeholder={strings.auth.name} />
    </SetupStepLayout>
  );
}
