import { getDb } from '@/data/db/client';
import { ensureSeedLoaded } from '@/data/db/seedLoader';
import type { ICatalogRepo } from '@/data/repositories/interfaces';
import type {
  Catalog,
  Complexity,
  EquipmentType,
  Exercise,
  MovementPattern,
  MuscleGroup,
  PeriodizationRow,
  RoutineBlock,
  RoutineDay,
  RoutineSlot,
  RoutineTemplate,
  SetType,
  TrainingType,
  WarmupStep,
} from '@/engine/types';

interface TrainingTypeRow {
  id: string;
  name: string;
  parent_id: string | null;
  has_levels: number;
  has_periodization: number;
  days_options: string;
  content_pending: number;
}

interface EquipmentTypeRow {
  id: string;
  name: string;
  category: 'general' | 'maquina';
  status: 'principal' | 'opcional';
  equivalent_equipment_ids: string;
}

interface MuscleGroupRow {
  id: string;
  name: string;
}

interface MovementPatternRow {
  id: string;
  name: string;
  description: string;
}

interface ExerciseRow {
  id: string;
  name: string;
  movement_pattern_id: string;
  primary_muscle_group_id: string;
  synergist_muscle_ids: string;
  equipment_type_id: string;
  complexity: Complexity;
  progression_group_id: string | null;
  progression_order: number | null;
  instructions: string;
  common_errors: string;
  video_placeholder: string;
  image_key: string | null;
  video_key: string | null;
  is_draft: number;
}

interface PeriodizationRowDb {
  training_type_id: string;
  level: number | null;
  week: number | null;
  focus: string;
  sets: string;
  reps: string;
  focus_load: string;
  tempo: string;
  rest_seconds: string;
  provisional: number;
}

interface RoutineTemplateRow {
  id: string;
  training_type_id: string;
  days_per_week: number;
  level: number | null;
  status: string;
}

interface WarmupStepRow {
  template_id: string;
  step_order: number;
  description: string;
  duration_or_reps: string;
}

interface RoutineDayRow {
  id: string;
  template_id: string;
  day_number: number;
  name: string;
}

interface RoutineBlockRow {
  id: string;
  day_id: string;
  block_order: number;
  muscle_group_id: string;
}

interface RoutineSlotRow {
  id: string;
  block_id: string;
  slot_order: number;
  movement_pattern_id: string;
  default_exercise_id: string;
  complement_exercise_id: string | null;
  set_type: SetType;
}

interface SlotSubstitutionRow {
  slot_id: string;
  exercise_id: string;
  priority: number;
}

function mapExercise(row: ExerciseRow): Exercise {
  return {
    id: row.id,
    name: row.name,
    movementPatternId: row.movement_pattern_id,
    primaryMuscleGroupId: row.primary_muscle_group_id,
    synergistMuscleIds: JSON.parse(row.synergist_muscle_ids) as string[],
    equipmentTypeId: row.equipment_type_id,
    complexity: row.complexity,
    progressionGroupId: row.progression_group_id,
    progressionOrder: row.progression_order,
    instructions: row.instructions,
    commonErrors: row.common_errors,
    videoPlaceholder: row.video_placeholder,
    imageKey: row.image_key,
    videoKey: row.video_key,
    isDraft: row.is_draft === 1,
  };
}

function mapTrainingType(row: TrainingTypeRow): TrainingType {
  return {
    id: row.id,
    name: row.name,
    parentId: row.parent_id,
    hasLevels: row.has_levels === 1,
    hasPeriodization: row.has_periodization === 1,
    daysOptions: JSON.parse(row.days_options) as number[],
    contentPending: row.content_pending === 1,
  };
}

export const sqliteCatalogRepo: ICatalogRepo = {
  async loadCatalog(): Promise<Catalog> {
    await ensureSeedLoaded();
    const db = await getDb();

    const [
      trainingTypeRows,
      equipmentRows,
      muscleGroupRows,
      patternRows,
      exerciseRows,
      periodizationRows,
      templateRows,
      warmupRows,
      dayRows,
      blockRows,
      slotRows,
      substitutionRows,
    ] = await Promise.all([
      db.getAllAsync<TrainingTypeRow>('SELECT * FROM training_types'),
      db.getAllAsync<EquipmentTypeRow>('SELECT * FROM equipment_types'),
      db.getAllAsync<MuscleGroupRow>('SELECT * FROM muscle_groups'),
      db.getAllAsync<MovementPatternRow>('SELECT * FROM movement_patterns'),
      db.getAllAsync<ExerciseRow>('SELECT * FROM exercises'),
      db.getAllAsync<PeriodizationRowDb>('SELECT * FROM periodization'),
      db.getAllAsync<RoutineTemplateRow>('SELECT * FROM routine_templates'),
      db.getAllAsync<WarmupStepRow>('SELECT * FROM routine_warmup_steps ORDER BY step_order'),
      db.getAllAsync<RoutineDayRow>('SELECT * FROM routine_days ORDER BY day_number'),
      db.getAllAsync<RoutineBlockRow>('SELECT * FROM routine_blocks ORDER BY block_order'),
      db.getAllAsync<RoutineSlotRow>('SELECT * FROM routine_slots ORDER BY slot_order'),
      db.getAllAsync<SlotSubstitutionRow>('SELECT * FROM slot_substitutions ORDER BY priority'),
    ]);

    const substitutionsBySlot = new Map<string, string[]>();
    for (const row of substitutionRows) {
      const list = substitutionsBySlot.get(row.slot_id) ?? [];
      list.push(row.exercise_id);
      substitutionsBySlot.set(row.slot_id, list);
    }

    const slots: RoutineSlot[] = slotRows.map((row) => ({
      id: row.id,
      blockId: row.block_id,
      order: row.slot_order,
      movementPatternId: row.movement_pattern_id,
      defaultExerciseId: row.default_exercise_id,
      complementExerciseId: row.complement_exercise_id,
      setType: row.set_type,
      substitutionIds: substitutionsBySlot.get(row.id) ?? [],
    }));
    const slotsByBlock = new Map<string, RoutineSlot[]>();
    for (const slot of slots) {
      const list = slotsByBlock.get(slot.blockId) ?? [];
      list.push(slot);
      slotsByBlock.set(slot.blockId, list);
    }

    const blocks: RoutineBlock[] = blockRows.map((row) => ({
      id: row.id,
      dayId: row.day_id,
      order: row.block_order,
      muscleGroupId: row.muscle_group_id,
      slots: slotsByBlock.get(row.id) ?? [],
    }));
    const blocksByDay = new Map<string, RoutineBlock[]>();
    for (const block of blocks) {
      const list = blocksByDay.get(block.dayId) ?? [];
      list.push(block);
      blocksByDay.set(block.dayId, list);
    }

    const days: RoutineDay[] = dayRows.map((row) => ({
      id: row.id,
      templateId: row.template_id,
      dayNumber: row.day_number,
      name: row.name,
      blocks: blocksByDay.get(row.id) ?? [],
    }));
    const daysByTemplate = new Map<string, RoutineDay[]>();
    for (const day of days) {
      const list = daysByTemplate.get(day.templateId) ?? [];
      list.push(day);
      daysByTemplate.set(day.templateId, list);
    }

    const warmupByTemplate = new Map<string, WarmupStep[]>();
    for (const row of warmupRows) {
      const list = warmupByTemplate.get(row.template_id) ?? [];
      list.push({ order: row.step_order, description: row.description, durationOrReps: row.duration_or_reps });
      warmupByTemplate.set(row.template_id, list);
    }

    const routineTemplates: RoutineTemplate[] = templateRows.map((row) => ({
      id: row.id,
      trainingTypeId: row.training_type_id,
      daysPerWeek: row.days_per_week,
      level: row.level,
      status: row.status,
      warmup: warmupByTemplate.get(row.id) ?? [],
      days: daysByTemplate.get(row.id) ?? [],
    }));

    const trainingTypes: TrainingType[] = trainingTypeRows.map(mapTrainingType);

    const equipmentTypes: EquipmentType[] = equipmentRows.map((row) => ({
      id: row.id,
      name: row.name,
      category: row.category,
      status: row.status,
      equivalentEquipmentIds: JSON.parse(row.equivalent_equipment_ids) as string[],
    }));

    const muscleGroups: MuscleGroup[] = muscleGroupRows.map((row) => ({ id: row.id, name: row.name }));

    const movementPatterns: MovementPattern[] = patternRows.map((row) => ({
      id: row.id,
      name: row.name,
      description: row.description,
    }));

    const periodization: PeriodizationRow[] = periodizationRows.map((row) => ({
      trainingTypeId: row.training_type_id,
      level: row.level,
      week: row.week,
      focus: row.focus,
      sets: row.sets,
      reps: row.reps,
      focusLoad: row.focus_load,
      tempo: row.tempo,
      restSeconds: row.rest_seconds,
      provisional: row.provisional === 1,
    }));

    return {
      trainingTypes,
      equipmentTypes,
      muscleGroups,
      movementPatterns,
      exercises: exerciseRows.map(mapExercise),
      periodization,
      routineTemplates,
    };
  },

  async getExerciseById(id: string): Promise<Exercise | null> {
    await ensureSeedLoaded();
    const db = await getDb();
    const row = await db.getFirstAsync<ExerciseRow>('SELECT * FROM exercises WHERE id = ?', [id]);
    return row ? mapExercise(row) : null;
  },

  async getTrainingTypeById(id: string): Promise<TrainingType | null> {
    await ensureSeedLoaded();
    const db = await getDb();
    const row = await db.getFirstAsync<TrainingTypeRow>('SELECT * FROM training_types WHERE id = ?', [id]);
    return row ? mapTrainingType(row) : null;
  },

  async listTrainingTypes(): Promise<TrainingType[]> {
    await ensureSeedLoaded();
    const db = await getDb();
    const rows = await db.getAllAsync<TrainingTypeRow>('SELECT * FROM training_types');
    return rows.map(mapTrainingType);
  },
};
