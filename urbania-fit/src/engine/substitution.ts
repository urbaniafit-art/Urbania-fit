import { CatalogIndex } from './catalogIndex';
import { COMPLEXITY_ORDER, Exercise, RoutineSlot, VariantOption } from './types';

/** true si el usuario puede realizar el ejercicio: tiene el equipamiento exacto o uno equivalente declarado. */
export function canPerform(
  exercise: Exercise,
  userEquipment: ReadonlySet<string>,
  index: CatalogIndex
): boolean {
  if (userEquipment.has(exercise.equipmentTypeId)) return true;
  const equipment = index.equipmentById.get(exercise.equipmentTypeId);
  if (!equipment) return false;
  return equipment.equivalentEquipmentIds.some((eq) => userEquipment.has(eq));
}

function complexityDistance(a: Exercise['complexity'], b: Exercise['complexity']): number {
  return Math.abs(COMPLEXITY_ORDER.indexOf(a) - COMPLEXITY_ORDER.indexOf(b));
}

/**
 * Ejercicios de sustitución válidos para un slot, en el orden oficial del
 * entrenador (Opción 1→4), validando la regla dura como blindaje defensivo
 * aunque el seed ya venga curado: mismo patrón + mismo grupo muscular
 * principal + complejidad del default ±1.
 */
function validSubstitutionCandidates(slot: RoutineSlot, index: CatalogIndex): Exercise[] {
  const defaultExercise = index.exercisesById.get(slot.defaultExerciseId);
  if (!defaultExercise) return [];

  return slot.substitutionIds
    .map((id) => index.exercisesById.get(id))
    .filter((ex): ex is Exercise => {
      if (!ex) return false;
      if (ex.movementPatternId !== slot.movementPatternId) return false;
      if (ex.primaryMuscleGroupId !== defaultExercise.primaryMuscleGroupId) return false;
      return complexityDistance(ex.complexity, defaultExercise.complexity) <= 1;
    });
}

/**
 * Variantes de progresión (fácil/intermedia/difícil) del ejercicio activo,
 * usadas para completar el mínimo de opciones en calistenia/adulto mayor.
 * Nunca aplica a gym (progression_group_id siempre null ahí).
 */
function progressionCandidates(currentExercise: Exercise, index: CatalogIndex): Exercise[] {
  if (!currentExercise.progressionGroupId) return [];
  const group = index.exercisesByProgressionGroup.get(currentExercise.progressionGroupId) ?? [];
  return group.filter((ex) => ex.id !== currentExercise.id);
}

export interface VariantOptionsInput {
  slot: RoutineSlot;
  /** Ejercicio activo del slot ahora mismo (default, favorito, o ya sustituido). */
  currentExerciseId: string;
  userEquipment: ReadonlySet<string>;
  index: CatalogIndex;
  /** gym = 4, calistenia/barras/adulto mayor = 2 (spec §3). */
  minimumRequired: number;
  /** true en calistenia/barras/adulto mayor; false en gym (no hay progression_group_id). */
  allowProgressionFallback: boolean;
}

/**
 * Lista completa de variantes para la pantalla de Variantes: sustituciones
 * válidas (disponibles primero, luego no disponibles para mostrar
 * deshabilitadas) y, si no alcanza el mínimo disponible, variantes de
 * progresión del ejercicio activo.
 */
export function getVariantOptions(input: VariantOptionsInput): VariantOption[] {
  const { slot, currentExerciseId, userEquipment, index, minimumRequired, allowProgressionFallback } = input;

  const substitutions = validSubstitutionCandidates(slot, index).map<VariantOption>((exercise, i) => ({
    exercise,
    kind: 'substitution',
    available: canPerform(exercise, userEquipment, index),
    priority: i + 1,
  }));

  const availableCount = substitutions.filter((o) => o.available).length;

  if (!allowProgressionFallback || availableCount >= minimumRequired) {
    return substitutions;
  }

  const currentExercise = index.exercisesById.get(currentExerciseId);
  if (!currentExercise) return substitutions;

  const progressionOptions = progressionCandidates(currentExercise, index).map<VariantOption>(
    (exercise, i) => ({
      exercise,
      kind: 'progression',
      available: canPerform(exercise, userEquipment, index),
      priority: substitutions.length + i + 1,
    })
  );

  return [...substitutions, ...progressionOptions];
}

/** Primer sustituto disponible por prioridad, o null si ninguno lo es (spec §7: el slot se salta). */
export function firstAvailableSubstitute(
  slot: RoutineSlot,
  userEquipment: ReadonlySet<string>,
  index: CatalogIndex
): Exercise | null {
  const candidates = validSubstitutionCandidates(slot, index);
  return candidates.find((ex) => canPerform(ex, userEquipment, index)) ?? null;
}
