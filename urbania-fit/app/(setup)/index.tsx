import { useRouter } from 'expo-router';
import React, { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { getRepos } from '@/data/repositories';
import { resolveSetupEntryRoute } from '@/features/setup/setupProgress';
import { useAuthStore } from '@/stores/authStore';
import { useProfileStore } from '@/stores/profileStore';
import { useTheme } from '@/theme';

/** Gate de entrada al wizard: resuelve el primer paso pendiente y redirige (soporta reabrir la app a mitad del setup). */
export default function SetupGateScreen() {
  const { palette } = useTheme();
  const router = useRouter();
  const userId = useAuthStore((s) => s.userId);

  useEffect(() => {
    (async () => {
      if (!userId) {
        router.replace('/(auth)/login');
        return;
      }
      if (!useProfileStore.getState().profile) {
        await useProfileStore.getState().load(userId);
      }
      const { profile, equipment } = useProfileStore.getState();
      const trainingType = profile?.trainingTypeId
        ? await getRepos().catalog.getTrainingTypeById(profile.trainingTypeId)
        : null;
      router.replace(resolveSetupEntryRoute(profile, equipment.length, trainingType) as never);
    })();
  }, [router, userId]);

  return (
    <View style={{ flex: 1, backgroundColor: palette.background, alignItems: 'center', justifyContent: 'center' }}>
      <ActivityIndicator color={palette.primary} />
    </View>
  );
}
