import { CatalogIndex } from './catalogIndex';
import { parseLeadingInt } from './planningUtils';
import { canPerform, firstAvailableSubstitute } from './substitution';
import {
  Exercise,
  PeriodizationRow,
  PlannedExercise,
  PlannedSet,
  RoutineSlot,
  RoutineTemplate,
  SessionPlan,
} from './types';

const GYM_LEVEL_3_FIRST_SET_NOTE =
  'Serie cercana a su 1-3RM. Realice un calentamiento previo con cargas progresivas antes de esta serie.';
const GYM_LEVEL_3_DROPSET_NOTE = 'Dropset: baje la carga entre 20% y 30% y continúe hasta el fallo técnico.';

export interface SessionGeneratorInput {
  template: RoutineTemplate;
  dayNumber: number;
  weekInCycle: number | null;
  periodizationRow: PeriodizationRow;
  userEquipment: ReadonlySet<string>;
  index: CatalogIndex;
  /** Favorito fijado por el usuario para ese slot (user_slot_favorites). */
  slotFavorites: ReadonlyMap<string, string>;
  /** Variante de progresión activa por progression_group_id (calistenia/adulto mayor). */
  variantSelections: ReadonlyMap<string, string>;
  /** true solo en gym nivel 3: dropset en la última serie del principal + nota de 1-3RM en la primera. */
  isGymLevel3: boolean;
}

function resolveChosenExerciseId(
  slot: RoutineSlot,
  slotFavorites: ReadonlyMap<string, string>,
  variantSelections: ReadonlyMap<string, string>,
  index: CatalogIndex
): string {
  const base = slotFavorites.get(slot.id) ?? slot.defaultExerciseId;
  const baseExercise = index.exercisesById.get(base);
  if (baseExercise?.progressionGroupId) {
    const selected = variantSelections.get(baseExercise.progressionGroupId);
    if (selected && index.exercisesById.has(selected)) return selected;
  }
  return base;
}

function buildSets(
  count: number,
  targetReps: string,
  role: 'principal' | 'complemento',
  isGymLevel3: boolean
): PlannedSet[] {
  const sets: PlannedSet[] = [];
  for (let i = 1; i <= count; i++) {
    const isFirst = i === 1;
    const isLast = i === count;
    const set: PlannedSet = { setNumber: i, kind: 'normal', targetReps };

    if (role === 'principal' && isGymLevel3) {
      if (isFirst) set.note = GYM_LEVEL_3_FIRST_SET_NOTE;
      if (isLast && count > 1) {
        set.kind = 'dropset';
        set.note = GYM_LEVEL_3_DROPSET_NOTE;
      }
    }
    sets.push(set);
  }
  return sets;
}

function plannedItemFor(
  slot: RoutineSlot,
  exercise: Exercise,
  role: 'principal' | 'complemento',
  wasSubstituted: boolean,
  substitutedFromId: string | null,
  order: number,
  setsCount: number,
  targetReps: string,
  restSeconds: string,
  isGymLevel3: boolean,
  pairedWithNext: boolean
): PlannedExercise {
  return {
    slotId: slot.id,
    order,
    exercise,
    role,
    wasSubstituted,
    substitutedFromId,
    skipped: false,
    sets: buildSets(setsCount, targetReps, role, isGymLevel3),
    restSeconds,
    pairedWithNext,
  };
}

/**
 * Genera el plan de la sesión del día: resuelve favorito/variante activa por
 * slot, sustituye por equipamiento faltante (o salta el slot si no hay
 * ninguna opción válida, spec §7), arma bi/super-series como unidad
 * principal→complemento→descanso y aplica dropset en gym nivel 3.
 */
export function generateSessionPlan(input: SessionGeneratorInput): SessionPlan {
  const {
    template,
    dayNumber,
    weekInCycle,
    periodizationRow,
    userEquipment,
    index,
    slotFavorites,
    variantSelections,
    isGymLevel3,
  } = input;

  const day = template.days.find((d) => d.dayNumber === dayNumber);
  if (!day) {
    throw new Error(`generateSessionPlan: día ${dayNumber} no existe en el template ${template.id}`);
  }

  const setsCount = parseLeadingInt(periodizationRow.sets, 1);
  const targetReps = periodizationRow.reps;
  const restSeconds = periodizationRow.restSeconds;
  const isCircuit = /circuito/i.test(periodizationRow.reps);

  const items: PlannedExercise[] = [];
  let order = 0;

  for (const block of day.blocks) {
    for (const slot of block.slots) {
      order += 1;
      const chosenId = resolveChosenExerciseId(slot, slotFavorites, variantSelections, index);
      const chosenExercise = index.exercisesById.get(chosenId);

      let activeExercise: Exercise | null = null;
      let wasSubstituted = false;

      if (chosenExercise && canPerform(chosenExercise, userEquipment, index)) {
        activeExercise = chosenExercise;
        wasSubstituted = chosenId !== slot.defaultExerciseId;
      } else {
        const substitute = firstAvailableSubstitute(slot, userEquipment, index);
        if (substitute) {
          activeExercise = substitute;
          wasSubstituted = true;
        }
      }

      if (!activeExercise) {
        // Spec §7: sin sustitución válida, el ejercicio se salta y la sesión se acorta.
        const fallbackDisplay = chosenExercise ?? index.exercisesById.get(slot.defaultExerciseId);
        if (fallbackDisplay) {
          items.push({
            slotId: slot.id,
            order,
            exercise: fallbackDisplay,
            role: 'principal',
            wasSubstituted: false,
            substitutedFromId: null,
            skipped: true,
            sets: [],
            restSeconds,
            pairedWithNext: false,
          });
        }
        continue;
      }

      const isPaired = slot.setType === 'bi_serie' || slot.setType === 'super_serie';

      items.push(
        plannedItemFor(
          slot,
          activeExercise,
          'principal',
          wasSubstituted,
          wasSubstituted ? slot.defaultExerciseId : null,
          order,
          setsCount,
          targetReps,
          restSeconds,
          isGymLevel3,
          isPaired
        )
      );

      if (isPaired && slot.complementExerciseId) {
        const complement = index.exercisesById.get(slot.complementExerciseId);
        if (complement) {
          order += 1;
          items.push(
            plannedItemFor(
              slot,
              complement,
              'complemento',
              false,
              null,
              order,
              setsCount,
              targetReps,
              restSeconds,
              false,
              false
            )
          );
        }
      }
    }
  }

  return {
    templateId: day.templateId,
    dayNumber: day.dayNumber,
    weekInCycle,
    focus: periodizationRow.focus,
    warmup: template.warmup,
    items,
    mode: isCircuit ? 'circuit' : 'standard',
    rounds: isCircuit ? setsCount : undefined,
  };
}
