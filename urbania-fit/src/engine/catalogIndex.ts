import { Catalog, EquipmentType, Exercise, RoutineSlot, RoutineTemplate } from './types';

export interface CatalogIndex {
  exercisesById: Map<string, Exercise>;
  equipmentById: Map<string, EquipmentType>;
  slotsById: Map<string, RoutineSlot>;
  templatesById: Map<string, RoutineTemplate>;
  exercisesByProgressionGroup: Map<string, Exercise[]>;
}

/** Construye índices por id una sola vez; todo el engine los recibe ya armados (nunca recorre arrays lineales repetidamente). */
export function buildCatalogIndex(catalog: Catalog): CatalogIndex {
  const exercisesById = new Map(catalog.exercises.map((e) => [e.id, e]));
  const equipmentById = new Map(catalog.equipmentTypes.map((e) => [e.id, e]));
  const templatesById = new Map(catalog.routineTemplates.map((t) => [t.id, t]));

  const slotsById = new Map<string, RoutineSlot>();
  for (const template of catalog.routineTemplates) {
    for (const day of template.days) {
      for (const block of day.blocks) {
        for (const slot of block.slots) {
          slotsById.set(slot.id, slot);
        }
      }
    }
  }

  const exercisesByProgressionGroup = new Map<string, Exercise[]>();
  for (const ex of catalog.exercises) {
    if (!ex.progressionGroupId) continue;
    const list = exercisesByProgressionGroup.get(ex.progressionGroupId) ?? [];
    list.push(ex);
    exercisesByProgressionGroup.set(ex.progressionGroupId, list);
  }
  for (const list of exercisesByProgressionGroup.values()) {
    list.sort((a, b) => (a.progressionOrder ?? 0) - (b.progressionOrder ?? 0));
  }

  return { exercisesById, equipmentById, slotsById, templatesById, exercisesByProgressionGroup };
}
