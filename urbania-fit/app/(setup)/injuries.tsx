import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Text, View } from 'react-native';

import { SetupStepLayout } from '@/components/setup/SetupStepLayout';
import { Card, TextField } from '@/components/ui';
import { strings } from '@/i18n/es';
import { useAuthStore } from '@/stores/authStore';
import { useProfileStore } from '@/stores/profileStore';
import { useTheme } from '@/theme';

export default function InjuriesStepScreen() {
  const { palette, spacing, typography } = useTheme();
  const router = useRouter();
  const userId = useAuthStore((s) => s.userId)!;
  const currentNotes = useProfileStore((s) => s.profile?.injuriesNotes ?? '');
  const update = useProfileStore((s) => s.update);
  const [notes, setNotes] = useState(currentNotes);
  const [loading, setLoading] = useState(false);

  async function onAccept() {
    setLoading(true);
    try {
      await update(userId, { injuriesNotes: notes, disclaimerAcceptedAt: new Date().toISOString() });
      router.push('/(setup)/fill-profile');
    } finally {
      setLoading(false);
    }
  }

  return (
    <SetupStepLayout
      step={11}
      title={strings.setup.injuriesTitle}
      onContinue={onAccept}
      continueLabel={strings.setup.disclaimerAccept}
      continueLoading={loading}
    >
      <TextField
        value={notes}
        onChangeText={setNotes}
        placeholder={strings.setup.injuriesPlaceholder}
        multiline
        numberOfLines={3}
        style={{ minHeight: 80, textAlignVertical: 'top' }}
      />

      <Card>
        <Text style={[typography.caption, { color: palette.textSecondary }]}>{strings.setup.disclaimer}</Text>
      </Card>
    </SetupStepLayout>
  );
}
