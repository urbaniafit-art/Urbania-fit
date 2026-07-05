import { z } from 'zod';

export const complexitySchema = z.enum(['baja', 'media', 'alta', 'muy_alta']);

export const trainingTypeSchema = z.object({
  id: z.string(),
  name: z.string(),
  parent_id: z.string().nullable(),
  has_levels: z.boolean(),
  has_periodization: z.boolean(),
  days_options: z.array(z.number()),
  content_pending: z.boolean().optional(),
});

export const equipmentTypeSchema = z.object({
  id: z.string(),
  name: z.string(),
  category: z.enum(['general', 'maquina']),
  status: z.enum(['principal', 'opcional']),
  equivalent_equipment_ids: z.array(z.string()),
});

export const muscleGroupSchema = z.object({
  id: z.string(),
  name: z.string(),
});

export const movementPatternSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
});

export const periodizationRowSchema = z.object({
  training_type_id: z.string(),
  level: z.number().nullable(),
  week: z.number().nullable(),
  focus: z.string(),
  sets: z.string(),
  reps: z.string(),
  focus_load: z.string(),
  tempo: z.string(),
  rest_seconds: z.string(),
  provisional: z.boolean(),
});

export const exerciseSchema = z.object({
  id: z.string(),
  name: z.string(),
  movement_pattern_id: z.string(),
  primary_muscle_group_id: z.string(),
  synergist_muscle_ids: z.array(z.string()),
  equipment_type_id: z.string(),
  complexity: complexitySchema,
  progression_group_id: z.string().nullable(),
  progression_order: z.number().nullable(),
  instructions: z.string().min(1),
  common_errors: z.string().min(1),
  video_placeholder: z.string().min(1),
});

export const warmupStepSchema = z.object({
  order: z.number(),
  description: z.string(),
  duration_or_reps: z.string(),
});

export const slotSchema = z.object({
  order: z.number(),
  movement_pattern_id: z.string(),
  default_exercise_id: z.string(),
  complement_exercise_id: z.string().nullable(),
  set_type: z.enum(['simple', 'bi_serie', 'super_serie']),
  substitution_ids: z.array(z.string()),
});

export const blockSchema = z.object({
  muscle_group_id: z.string(),
  slots: z.array(slotSchema),
});

export const daySchema = z.object({
  day_number: z.number(),
  name: z.string(),
  blocks: z.array(blockSchema),
});

export const routineTemplateSchema = z.object({
  id: z.string(),
  training_type_id: z.string(),
  days_per_week: z.number(),
  level: z.number().nullable(),
  _status: z.string().optional(),
  warmup: z.array(warmupStepSchema),
  days: z.array(daySchema),
});

export const seedPartSchema = z.object({
  _meta: z.record(z.string(), z.unknown()).optional(),
  training_types: z.array(trainingTypeSchema).optional(),
  equipment_types: z.array(equipmentTypeSchema).optional(),
  muscle_groups: z.array(muscleGroupSchema).optional(),
  movement_patterns: z.array(movementPatternSchema).optional(),
  periodization: z.array(periodizationRowSchema).optional(),
  routine_templates: z.array(routineTemplateSchema).optional(),
  exercises: z.array(exerciseSchema).optional(),
});

export type SeedPartParsed = z.infer<typeof seedPartSchema>;
