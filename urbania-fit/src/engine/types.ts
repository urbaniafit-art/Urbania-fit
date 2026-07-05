/** Tipos de dominio compartidos entre repositorios (src/data) y el motor (src/engine). POJOs puros. */

export type Complexity = 'baja' | 'media' | 'alta' | 'muy_alta';
export const COMPLEXITY_ORDER: Complexity[] = ['baja', 'media', 'alta', 'muy_alta'];

export type SetType = 'simple' | 'bi_serie' | 'super_serie';
export type ExerciseRole = 'principal' | 'complemento';
export type SetKind = 'normal' | 'dropset';
export type SessionStatus = 'in_progress' | 'completed' | 'abandoned';

export interface TrainingType {
  id: string;
  name: string;
  parentId: string | null;
  hasLevels: boolean;
  hasPeriodization: boolean;
  daysOptions: number[];
  contentPending: boolean;
}

export interface EquipmentType {
  id: string;
  name: string;
  category: 'general' | 'maquina';
  status: 'principal' | 'opcional';
  equivalentEquipmentIds: string[];
}

export interface MuscleGroup {
  id: string;
  name: string;
}

export interface MovementPattern {
  id: string;
  name: string;
  description: string;
}

export interface Exercise {
  id: string;
  name: string;
  movementPatternId: string;
  primaryMuscleGroupId: string;
  synergistMuscleIds: string[];
  equipmentTypeId: string;
  complexity: Complexity;
  progressionGroupId: string | null;
  progressionOrder: number | null;
  instructions: string;
  commonErrors: string;
  videoPlaceholder: string;
  imageKey: string | null;
  videoKey: string | null;
  isDraft: boolean;
}

export interface PeriodizationRow {
  trainingTypeId: string;
  level: number | null;
  week: number | null;
  focus: string;
  sets: string;
  reps: string;
  focusLoad: string;
  tempo: string;
  restSeconds: string;
  provisional: boolean;
}

export interface RoutineSlot {
  id: string;
  blockId: string;
  order: number;
  movementPatternId: string;
  defaultExerciseId: string;
  complementExerciseId: string | null;
  setType: SetType;
  /** exercise ids en orden de prioridad oficial (Opción 1 → 4). */
  substitutionIds: string[];
}

export interface RoutineBlock {
  id: string;
  dayId: string;
  order: number;
  muscleGroupId: string;
  slots: RoutineSlot[];
}

export interface RoutineDay {
  id: string;
  templateId: string;
  dayNumber: number;
  name: string;
  blocks: RoutineBlock[];
}

export interface WarmupStep {
  order: number;
  description: string;
  durationOrReps: string;
}

export interface RoutineTemplate {
  id: string;
  trainingTypeId: string;
  daysPerWeek: number;
  level: number | null;
  status: string;
  warmup: WarmupStep[];
  days: RoutineDay[];
}

/** Todo el catálogo cargado en memoria; el engine opera exclusivamente sobre esto. */
export interface Catalog {
  trainingTypes: TrainingType[];
  equipmentTypes: EquipmentType[];
  muscleGroups: MuscleGroup[];
  movementPatterns: MovementPattern[];
  exercises: Exercise[];
  periodization: PeriodizationRow[];
  routineTemplates: RoutineTemplate[];
}

export interface CycleState {
  userId: string;
  routineTemplateId: string;
  /** ISO date (yyyy-MM-dd) */
  cycleStartDate: string;
  /** null si el training type no tiene periodización (adulto mayor). */
  currentWeek: 1 | 2 | 3 | 4 | null;
  weekStartDate: string;
  lastWorkoutDate: string | null;
  levelStartedAt: string;
  completedDaysThisWeek: number[];
}

export type CycleAction =
  | 'none'
  | 'resumed_after_absence'
  | 'cycle_restarted'
  | 'cycle_rolled_over';

export interface CycleResolution {
  week: 1 | 2 | 3 | 4 | null;
  action: CycleAction;
  newState: CycleState;
}

export type VariantKind = 'substitution' | 'progression';

export interface VariantOption {
  exercise: Exercise;
  kind: VariantKind;
  /** false si el usuario no tiene equipamiento para este ejercicio (se muestra igual, deshabilitado). */
  available: boolean;
  priority: number;
}

export interface PlannedSet {
  setNumber: number;
  kind: SetKind;
  targetReps: string;
  /** Instrucción puntual de esta serie (ej. gym N3 serie 1: "cercana a 1-3RM, con calentamiento previo"). */
  note?: string;
}

export interface PlannedExercise {
  slotId: string | null;
  order: number;
  exercise: Exercise;
  role: ExerciseRole;
  wasSubstituted: boolean;
  substitutedFromId: string | null;
  skipped: boolean;
  sets: PlannedSet[];
  restSeconds: string;
  /** true si el bloque A→B (bi/super-serie) comparte descanso al cerrar la unidad. */
  pairedWithNext: boolean;
}

export interface SessionPlan {
  templateId: string;
  dayNumber: number;
  weekInCycle: number | null;
  focus: string;
  warmup: WarmupStep[];
  items: PlannedExercise[];
  mode: 'standard' | 'circuit';
  rounds?: number;
}

export interface LevelSuggestion {
  trigger: 'felt_easy' | 'three_months';
  suggestedAt: string;
}
