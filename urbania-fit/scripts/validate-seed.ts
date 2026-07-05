/**
 * Valida todas las partes del seed (src/data/seed/urbania_fit_seed_parte*.json):
 * schema (zod), integridad referencial cruzada entre partes, y las reglas de
 * negocio del spec (mínimo de sustituciones por slot, grupos de progresión
 * completos de 3). Correr con `npm run validate-seed`.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

import {
  complexitySchema,
  seedPartSchema,
} from '../src/data/seed/validation/seedSchema';

const SEED_DIR = join(__dirname, '..', 'src', 'data', 'seed');
const COMPLEXITY_ORDER = complexitySchema.options;

interface ExerciseRecord {
  id: string;
  name: string;
  movement_pattern_id: string;
  primary_muscle_group_id: string;
  synergist_muscle_ids: string[];
  equipment_type_id: string;
  complexity: string;
  progression_group_id: string | null;
  progression_order: number | null;
  sourceFile: string;
}

function complexityDistance(a: string, b: string): number {
  return Math.abs(COMPLEXITY_ORDER.indexOf(a as never) - COMPLEXITY_ORDER.indexOf(b as never));
}

function main(): number {
  const errors: string[] = [];
  const warnings: string[] = [];

  const files = readdirSync(SEED_DIR)
    .filter((f) => /^urbania_fit_seed_parte\d+\.json$/.test(f))
    .sort();

  if (files.length === 0) {
    console.error(`No se encontraron partes del seed en ${SEED_DIR}`);
    return 1;
  }

  console.log(`Partes encontradas: ${files.join(', ')}`);

  const trainingTypeIds = new Set<string>();
  const equipmentTypeIds = new Map<string, { equivalent_equipment_ids: string[] }>();
  const muscleGroupIds = new Set<string>();
  const movementPatternIds = new Set<string>();
  const exercisesById = new Map<string, ExerciseRecord>();
  const exerciseIdOwners = new Map<string, string>(); // id -> archivo, para detectar duplicados
  const routineTemplateIds = new Map<string, string>(); // id -> training_type_id
  const periodizationTrainingTypeRefs: Array<{ trainingTypeId: string; file: string }> = [];

  interface SlotCheck {
    file: string;
    templateId: string;
    trainingTypeId: string;
    dayNumber: number;
    blockMuscleGroupId: string;
    order: number;
    movementPatternId: string;
    defaultExerciseId: string;
    complementExerciseId: string | null;
    substitutionIds: string[];
  }
  const slotChecks: SlotCheck[] = [];

  for (const file of files) {
    const raw = readFileSync(join(SEED_DIR, file), 'utf-8');
    let json: unknown;
    try {
      json = JSON.parse(raw);
    } catch (e) {
      errors.push(`${file}: JSON inválido (${(e as Error).message})`);
      continue;
    }

    const parsed = seedPartSchema.safeParse(json);
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        errors.push(`${file}: schema — ${issue.path.join('.')}: ${issue.message}`);
      }
      continue;
    }
    const part = parsed.data;

    for (const t of part.training_types ?? []) trainingTypeIds.add(t.id);
    for (const e of part.equipment_types ?? [])
      equipmentTypeIds.set(e.id, { equivalent_equipment_ids: e.equivalent_equipment_ids });
    for (const m of part.muscle_groups ?? []) muscleGroupIds.add(m.id);
    for (const p of part.movement_patterns ?? []) movementPatternIds.add(p.id);

    for (const ex of part.exercises ?? []) {
      if (exerciseIdOwners.has(ex.id)) {
        errors.push(`${file}: ejercicio duplicado '${ex.id}' (ya definido en ${exerciseIdOwners.get(ex.id)})`);
        continue;
      }
      exerciseIdOwners.set(ex.id, file);
      exercisesById.set(ex.id, { ...ex, sourceFile: file });
    }

    for (const row of part.periodization ?? []) {
      periodizationTrainingTypeRefs.push({ trainingTypeId: row.training_type_id, file });
    }

    for (const tpl of part.routine_templates ?? []) {
      if (routineTemplateIds.has(tpl.id)) {
        errors.push(`${file}: routine_template duplicado '${tpl.id}'`);
      }
      routineTemplateIds.set(tpl.id, tpl.training_type_id);

      for (const day of tpl.days) {
        for (const block of day.blocks) {
          for (const slot of block.slots) {
            slotChecks.push({
              file,
              templateId: tpl.id,
              trainingTypeId: tpl.training_type_id,
              dayNumber: day.day_number,
              blockMuscleGroupId: block.muscle_group_id,
              order: slot.order,
              movementPatternId: slot.movement_pattern_id,
              defaultExerciseId: slot.default_exercise_id,
              complementExerciseId: slot.complement_exercise_id,
              substitutionIds: slot.substitution_ids,
            });
          }
        }
      }
    }
  }

  // --- Integridad referencial: exercises ---
  for (const ex of exercisesById.values()) {
    if (!movementPatternIds.has(ex.movement_pattern_id)) {
      errors.push(`${ex.sourceFile}: ejercicio '${ex.id}' referencia movement_pattern_id inexistente '${ex.movement_pattern_id}'`);
    }
    if (!muscleGroupIds.has(ex.primary_muscle_group_id)) {
      errors.push(`${ex.sourceFile}: ejercicio '${ex.id}' referencia primary_muscle_group_id inexistente '${ex.primary_muscle_group_id}'`);
    }
    for (const syn of ex.synergist_muscle_ids) {
      if (!muscleGroupIds.has(syn)) {
        errors.push(`${ex.sourceFile}: ejercicio '${ex.id}' referencia synergist muscle inexistente '${syn}'`);
      }
    }
    if (!equipmentTypeIds.has(ex.equipment_type_id)) {
      errors.push(`${ex.sourceFile}: ejercicio '${ex.id}' referencia equipment_type_id inexistente '${ex.equipment_type_id}'`);
    }
  }

  // --- Grupos de progresión: exactamente 3, órdenes 1/2/3 sin huecos ni repetidos ---
  const byProgressionGroup = new Map<string, ExerciseRecord[]>();
  for (const ex of exercisesById.values()) {
    if (!ex.progression_group_id) continue;
    const list = byProgressionGroup.get(ex.progression_group_id) ?? [];
    list.push(ex);
    byProgressionGroup.set(ex.progression_group_id, list);
  }
  for (const [groupId, list] of byProgressionGroup) {
    if (list.length !== 3) {
      errors.push(`progression_group_id '${groupId}' tiene ${list.length} ejercicios (debe tener exactamente 3): ${list.map((e) => e.id).join(', ')}`);
      continue;
    }
    const orders = list.map((e) => e.progression_order).sort();
    if (JSON.stringify(orders) !== JSON.stringify([1, 2, 3])) {
      errors.push(`progression_group_id '${groupId}' tiene progression_order inválidos (${orders.join(',')}), deben ser 1,2,3`);
    }
  }

  // --- periodization: training_type_id debe existir ---
  for (const { trainingTypeId, file } of periodizationTrainingTypeRefs) {
    if (!trainingTypeIds.has(trainingTypeId)) {
      errors.push(`${file}: periodization referencia training_type_id inexistente '${trainingTypeId}'`);
    }
  }

  // --- routine_templates: referencias e integridad de slots ---
  for (const check of slotChecks) {
    if (!trainingTypeIds.has(check.trainingTypeId)) {
      errors.push(`${check.file}: template '${check.templateId}' referencia training_type_id inexistente '${check.trainingTypeId}'`);
    }
    if (!muscleGroupIds.has(check.blockMuscleGroupId)) {
      errors.push(`${check.file}: template '${check.templateId}' día ${check.dayNumber} bloque con muscle_group_id inexistente '${check.blockMuscleGroupId}'`);
    }
    if (!movementPatternIds.has(check.movementPatternId)) {
      errors.push(`${check.file}: template '${check.templateId}' slot ${check.order} con movement_pattern_id inexistente '${check.movementPatternId}'`);
    }

    const defaultExercise = exercisesById.get(check.defaultExerciseId);
    if (!defaultExercise) {
      errors.push(`${check.file}: template '${check.templateId}' slot ${check.order} default_exercise_id inexistente '${check.defaultExerciseId}'`);
      continue;
    }
    if (check.complementExerciseId && !exercisesById.has(check.complementExerciseId)) {
      errors.push(`${check.file}: template '${check.templateId}' slot ${check.order} complement_exercise_id inexistente '${check.complementExerciseId}'`);
    }

    let validSubCount = 0;
    for (const subId of check.substitutionIds) {
      const sub = exercisesById.get(subId);
      if (!sub) {
        errors.push(`${check.file}: template '${check.templateId}' slot ${check.order} substitution_id inexistente '${subId}'`);
        continue;
      }
      const matchesRule =
        sub.movement_pattern_id === check.movementPatternId &&
        sub.primary_muscle_group_id === defaultExercise.primary_muscle_group_id &&
        complexityDistance(sub.complexity, defaultExercise.complexity) <= 1;
      if (matchesRule) validSubCount += 1;
      else {
        warnings.push(
          `${check.file}: template '${check.templateId}' slot ${check.order} — sustituto '${subId}' no cumple la regla dura (patrón/músculo/complejidad±1) respecto del default '${check.defaultExerciseId}'`
        );
      }
    }

    const progressionPoolSize = defaultExercise.progression_group_id
      ? (byProgressionGroup.get(defaultExercise.progression_group_id)?.length ?? 1) - 1
      : 0;

    const isGym = check.trainingTypeId === 'gym';
    const required = isGym ? 4 : 2;
    const available = validSubCount + (isGym ? 0 : progressionPoolSize);

    if (available < required) {
      errors.push(
        `${check.file}: template '${check.templateId}' día ${check.dayNumber} slot ${check.order} (default '${check.defaultExerciseId}') solo tiene ${available} opción(es) válida(s), mínimo requerido ${required}`
      );
    }
  }

  console.log('\n--- Resumen ---');
  console.log(`training_types: ${trainingTypeIds.size}`);
  console.log(`equipment_types: ${equipmentTypeIds.size}`);
  console.log(`muscle_groups: ${muscleGroupIds.size}`);
  console.log(`movement_patterns: ${movementPatternIds.size}`);
  console.log(`exercises: ${exercisesById.size}`);
  console.log(`progression_groups: ${byProgressionGroup.size}`);
  console.log(`routine_templates: ${routineTemplateIds.size}`);

  if (warnings.length > 0) {
    console.log(`\n--- Advertencias (${warnings.length}) ---`);
    for (const w of warnings) console.log(`  ! ${w}`);
  }

  if (errors.length > 0) {
    console.log(`\n--- Errores (${errors.length}) ---`);
    for (const e of errors) console.log(`  x ${e}`);
    console.log(`\nValidación FALLIDA: ${errors.length} error(es).`);
    return 1;
  }

  console.log('\nValidación OK: 0 errores.');
  return 0;
}

process.exit(main());
