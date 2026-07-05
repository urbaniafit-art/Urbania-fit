import { CatalogIndex } from './catalogIndex';
import { Exercise } from './types';

/**
 * Las 3 variantes fácil/intermedia/difícil de un mismo ejercicio, ordenadas
 * por progression_order. Solo existe en calistenia/barras/adulto mayor — en
 * gym progression_group_id es siempre null y esto devuelve un array vacío.
 * El cambio de variante es siempre manual del usuario (spec §4): esta función
 * solo lista opciones, nunca decide ni sugiere una.
 */
export function getProgressionVariants(exercise: Exercise, index: CatalogIndex): Exercise[] {
  if (!exercise.progressionGroupId) return [];
  return index.exercisesByProgressionGroup.get(exercise.progressionGroupId) ?? [];
}

export function getProgressionVariantsByGroupId(groupId: string, index: CatalogIndex): Exercise[] {
  return index.exercisesByProgressionGroup.get(groupId) ?? [];
}
