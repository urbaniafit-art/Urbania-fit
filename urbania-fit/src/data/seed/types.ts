/** Tipos del JSON crudo tal como lo entrega el entrenador/asistente (urbania_fit_seed_parteN.json). */

export interface RawTrainingType {
  id: string;
  name: string;
  parent_id: string | null;
  has_levels: boolean;
  has_periodization: boolean;
  days_options: number[];
  content_pending?: boolean;
}

export interface RawEquipmentType {
  id: string;
  name: string;
  category: 'general' | 'maquina';
  status: 'principal' | 'opcional';
  equivalent_equipment_ids: string[];
}

export interface RawMuscleGroup {
  id: string;
  name: string;
}

export interface RawMovementPattern {
  id: string;
  name: string;
  description: string;
}

export interface RawPeriodizationRow {
  training_type_id: string;
  level: number | null;
  week: number | null;
  focus: string;
  sets: string;
  reps: string;
  focus_load: string;
  tempo: string;
  rest_seconds: string;
  provisional: boolean;
}

export interface RawExercise {
  id: string;
  name: string;
  movement_pattern_id: string;
  primary_muscle_group_id: string;
  synergist_muscle_ids: string[];
  equipment_type_id: string;
  complexity: 'baja' | 'media' | 'alta' | 'muy_alta';
  progression_group_id: string | null;
  progression_order: number | null;
  instructions: string;
  common_errors: string;
  video_placeholder: string;
}

export interface RawWarmupStep {
  order: number;
  description: string;
  duration_or_reps: string;
}

export interface RawSlot {
  order: number;
  movement_pattern_id: string;
  default_exercise_id: string;
  complement_exercise_id: string | null;
  set_type: 'simple' | 'bi_serie' | 'super_serie';
  substitution_ids: string[];
}

export interface RawBlock {
  muscle_group_id: string;
  slots: RawSlot[];
}

export interface RawDay {
  day_number: number;
  name: string;
  blocks: RawBlock[];
}

export interface RawRoutineTemplate {
  id: string;
  training_type_id: string;
  days_per_week: number;
  level: number | null;
  _status?: string;
  warmup: RawWarmupStep[];
  days: RawDay[];
}

export interface SeedPart {
  _meta?: Record<string, unknown>;
  training_types?: RawTrainingType[];
  equipment_types?: RawEquipmentType[];
  muscle_groups?: RawMuscleGroup[];
  movement_patterns?: RawMovementPattern[];
  periodization?: RawPeriodizationRow[];
  routine_templates?: RawRoutineTemplate[];
  exercises?: RawExercise[];
}
