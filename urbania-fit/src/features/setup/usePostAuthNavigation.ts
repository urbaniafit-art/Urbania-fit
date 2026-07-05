import { router } from 'expo-router';

import { getRepos } from '@/data/repositories';
import { useProfileStore } from '@/stores/profileStore';

import { resolveSetupEntryRoute } from './setupProgress';

/** Tras login/registro exitoso: carga el perfil y navega al primer paso pendiente del setup, o a Home si ya está completo. */
export async function navigateAfterAuth(userId: string): Promise<void> {
  await useProfileStore.getState().load(userId);
  const { profile, equipment } = useProfileStore.getState();

  const trainingType = profile?.trainingTypeId
    ? await getRepos().catalog.getTrainingTypeById(profile.trainingTypeId)
    : null;

  const route = resolveSetupEntryRoute(profile, equipment.length, trainingType);
  router.replace(route as never);
}
