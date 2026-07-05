import { useQuery, useQueryClient } from '@tanstack/react-query';

import type { UserProfile } from '@/data/repositories/interfaces';
import { getRepos } from '@/data/repositories';
import { Catalog, computeCycleOnOpen, CycleState, toISODate } from '@/engine';

function findMatchingTemplate(catalog: Catalog, profile: UserProfile) {
  const trainingType = catalog.trainingTypes.find((t) => t.id === profile.trainingTypeId);
  const template = catalog.routineTemplates.find(
    (t) =>
      t.trainingTypeId === profile.trainingTypeId &&
      t.daysPerWeek === profile.daysPerWeek &&
      (trainingType?.hasLevels ? t.level === profile.level : true)
  );
  return { trainingType, template };
}

/**
 * Resuelve (e inicializa si es la primera vez) el estado de ciclo del
 * usuario, aplicando las reglas de ausencia/avance del engine cada vez que
 * se abre la app. Persiste cualquier cambio de estado automáticamente.
 */
export function useCycleState(userId: string | null, catalog: Catalog | null, profile: UserProfile | null) {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ['cycle-state', userId],
    queryFn: async (): Promise<CycleState | null> => {
      const repos = getRepos();
      const today = toISODate(new Date());
      const existing = await repos.cycle.getCycleState(userId!);

      if (!existing) {
        if (!catalog || !profile?.trainingTypeId || profile.daysPerWeek == null) return null;
        const { trainingType, template } = findMatchingTemplate(catalog, profile);
        if (!template) return null;

        const initialState: CycleState = {
          userId: userId!,
          routineTemplateId: template.id,
          cycleStartDate: today,
          currentWeek: trainingType?.hasPeriodization ? 1 : null,
          weekStartDate: today,
          lastWorkoutDate: null,
          levelStartedAt: today,
          completedDaysThisWeek: [],
        };
        await repos.cycle.saveCycleState(initialState);
        return initialState;
      }

      const resolution = computeCycleOnOpen(existing, today);
      if (resolution.action !== 'none') {
        await repos.cycle.saveCycleState(resolution.newState);
      }
      return resolution.newState;
    },
    enabled: !!userId && !!catalog && !!profile,
  });

  async function markDayCompleted(dayNumber: number) {
    if (!query.data) return;
    const updated: CycleState = {
      ...query.data,
      lastWorkoutDate: toISODate(new Date()),
      completedDaysThisWeek: Array.from(new Set([...query.data.completedDaysThisWeek, dayNumber])),
    };
    await getRepos().cycle.saveCycleState(updated);
    queryClient.setQueryData(['cycle-state', userId], updated);
  }

  return { ...query, markDayCompleted };
}
