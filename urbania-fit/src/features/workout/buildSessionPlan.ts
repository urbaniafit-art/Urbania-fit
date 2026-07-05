import type { UserProfile } from '@/data/repositories/interfaces';
import { getRepos } from '@/data/repositories';
import { buildCatalogIndex, Catalog, CycleState, generateSessionPlan, SessionPlan } from '@/engine';

/**
 * Junta todo lo que `generateSessionPlan` necesita (equipamiento, favoritos
 * de slot, variantes de progresión activas) y arma el plan del día. No es un
 * hook para poder reusarse tanto en react-query como en acciones puntuales
 * (ej. "generar de nuevo tras cambiar equipamiento").
 */
export async function buildSessionPlanForDay(input: {
  userId: string;
  catalog: Catalog;
  cycleState: CycleState;
  profile: UserProfile;
  dayNumber: number;
}): Promise<SessionPlan | null> {
  const { userId, catalog, cycleState, profile, dayNumber } = input;
  const repos = getRepos();
  const index = buildCatalogIndex(catalog);

  const template = index.templatesById.get(cycleState.routineTemplateId);
  if (!template) return null;

  const trainingType = catalog.trainingTypes.find((t) => t.id === template.trainingTypeId);
  if (!trainingType) return null;

  const periodizationRow = catalog.periodization.find(
    (p) =>
      p.trainingTypeId === trainingType.id &&
      (trainingType.hasLevels ? p.level === profile.level : true) &&
      (trainingType.hasPeriodization ? p.week === cycleState.currentWeek : p.week === null)
  );
  if (!periodizationRow) return null;

  const day = template.days.find((d) => d.dayNumber === dayNumber);
  if (!day) return null;

  const equipmentList = await repos.user.getEquipment(userId);
  const userEquipment = new Set(equipmentList);

  const slotFavorites = new Map<string, string>();
  const variantSelections = new Map<string, string>();

  for (const block of day.blocks) {
    for (const slot of block.slots) {
      const favorite = await repos.cycle.getSlotFavorite(userId, slot.id);
      if (favorite) slotFavorites.set(slot.id, favorite);

      const chosenId = favorite ?? slot.defaultExerciseId;
      const chosenExercise = index.exercisesById.get(chosenId);
      if (chosenExercise?.progressionGroupId && !variantSelections.has(chosenExercise.progressionGroupId)) {
        const selected = await repos.cycle.getVariantSelection(userId, chosenExercise.progressionGroupId);
        if (selected) variantSelections.set(chosenExercise.progressionGroupId, selected);
      }
    }
  }

  return generateSessionPlan({
    template,
    dayNumber,
    weekInCycle: cycleState.currentWeek,
    periodizationRow,
    userEquipment,
    index,
    slotFavorites,
    variantSelections,
    isGymLevel3: template.trainingTypeId === 'gym' && profile.level === 3,
  });
}

/** Primer día del template aún no completado esta semana (o el día 1 si ya se completaron todos). */
export function resolveNextDayNumber(catalog: Catalog, cycleState: CycleState): number {
  const index = buildCatalogIndex(catalog);
  const template = index.templatesById.get(cycleState.routineTemplateId);
  const dayNumbers = (template?.days ?? []).map((d) => d.dayNumber).sort((a, b) => a - b);
  const next = dayNumbers.find((d) => !cycleState.completedDaysThisWeek.includes(d));
  return next ?? dayNumbers[0] ?? 1;
}
