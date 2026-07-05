import { buildCatalogIndex } from '../catalogIndex';
import {
  Catalog,
  Exercise,
  MovementPattern,
  MuscleGroup,
  PeriodizationRow,
  RoutineTemplate,
} from '../types';

const equipmentTypes: Catalog['equipmentTypes'] = [
  { id: 'peso_corporal', name: 'Peso corporal', category: 'general', status: 'principal', equivalentEquipmentIds: [] },
  { id: 'barra', name: 'Barra', category: 'general', status: 'principal', equivalentEquipmentIds: ['mancuernas'] },
  { id: 'mancuernas', name: 'Mancuernas', category: 'general', status: 'principal', equivalentEquipmentIds: ['barra'] },
  { id: 'maq_prensa', name: 'Prensa', category: 'maquina', status: 'principal', equivalentEquipmentIds: ['maq_hack'] },
  { id: 'maq_hack', name: 'Hack squat', category: 'maquina', status: 'principal', equivalentEquipmentIds: ['maq_prensa'] },
  { id: 'polea', name: 'Polea', category: 'general', status: 'principal', equivalentEquipmentIds: [] },
];

const muscleGroups: MuscleGroup[] = [
  { id: 'cuadriceps', name: 'Cuádriceps' },
  { id: 'pecho', name: 'Pecho' },
  { id: 'triceps', name: 'Tríceps' },
  { id: 'core', name: 'Core' },
];

const movementPatterns: MovementPattern[] = [
  { id: 'dominante_rodilla', name: 'Dominante de rodilla', description: '' },
  { id: 'unilateral_pierna', name: 'Unilateral de pierna', description: '' },
  { id: 'empuje_horizontal', name: 'Empuje horizontal', description: '' },
  { id: 'extension_codo', name: 'Extensión de codo', description: '' },
];

function ex(partial: Partial<Exercise> & Pick<Exercise, 'id' | 'movementPatternId' | 'primaryMuscleGroupId' | 'equipmentTypeId' | 'complexity'>): Exercise {
  return {
    name: partial.id,
    synergistMuscleIds: [],
    progressionGroupId: null,
    progressionOrder: null,
    instructions: 'Instrucciones de prueba.',
    commonErrors: 'Errores de prueba.',
    videoPlaceholder: '',
    imageKey: null,
    videoKey: null,
    isDraft: true,
    ...partial,
  };
}

const exercises: Exercise[] = [
  ex({ id: 'sentadilla_barra', movementPatternId: 'dominante_rodilla', primaryMuscleGroupId: 'cuadriceps', equipmentTypeId: 'barra', complexity: 'alta' }),
  ex({ id: 'sentadilla_mancuernas', movementPatternId: 'dominante_rodilla', primaryMuscleGroupId: 'cuadriceps', equipmentTypeId: 'mancuernas', complexity: 'media' }),
  ex({ id: 'sentadilla_hack', movementPatternId: 'dominante_rodilla', primaryMuscleGroupId: 'cuadriceps', equipmentTypeId: 'maq_hack', complexity: 'alta' }),
  ex({ id: 'prensa_piernas', movementPatternId: 'dominante_rodilla', primaryMuscleGroupId: 'cuadriceps', equipmentTypeId: 'maq_prensa', complexity: 'media' }),
  ex({ id: 'zancadas_mancuernas', movementPatternId: 'unilateral_pierna', primaryMuscleGroupId: 'cuadriceps', equipmentTypeId: 'mancuernas', complexity: 'media' }),
  ex({ id: 'press_banca', movementPatternId: 'empuje_horizontal', primaryMuscleGroupId: 'pecho', equipmentTypeId: 'barra', complexity: 'alta' }),
  ex({ id: 'fondos_triceps', movementPatternId: 'extension_codo', primaryMuscleGroupId: 'triceps', equipmentTypeId: 'peso_corporal', complexity: 'media' }),
  ex({ id: 'flexiones_rodillas', movementPatternId: 'empuje_horizontal', primaryMuscleGroupId: 'pecho', equipmentTypeId: 'peso_corporal', complexity: 'baja', progressionGroupId: 'flexiones_group', progressionOrder: 1 }),
  ex({ id: 'flexiones_estandar', movementPatternId: 'empuje_horizontal', primaryMuscleGroupId: 'pecho', equipmentTypeId: 'peso_corporal', complexity: 'media', progressionGroupId: 'flexiones_group', progressionOrder: 2 }),
  ex({ id: 'flexiones_diamante', movementPatternId: 'empuje_horizontal', primaryMuscleGroupId: 'pecho', equipmentTypeId: 'peso_corporal', complexity: 'alta', progressionGroupId: 'flexiones_group', progressionOrder: 3 }),
];

const periodization: PeriodizationRow[] = [
  { trainingTypeId: 'gym', level: 2, week: 1, focus: 'Fuerza', sets: '4', reps: '6-8', focusLoad: 'pesado', tempo: 'controlado', restSeconds: '90-120', provisional: false },
  { trainingTypeId: 'gym', level: 3, week: 1, focus: 'Fuerza', sets: '3', reps: '6-8', focusLoad: 'pesado', tempo: 'controlado', restSeconds: '120-150', provisional: false },
  { trainingTypeId: 'calistenia_piso', level: 1, week: 1, focus: 'Fuerza', sets: '3', reps: '6-8', focusLoad: '', tempo: '3-1-1', restSeconds: '90', provisional: false },
  { trainingTypeId: 'calistenia_piso', level: 1, week: 3, focus: 'Resistencia', sets: '3', reps: '12-15 (circuito)', focusLoad: '', tempo: 'continuo', restSeconds: '30-45 entre ejercicios; 90 entre vueltas', provisional: false },
];

const routineTemplates: RoutineTemplate[] = [
  {
    id: 'gym_test_n2',
    trainingTypeId: 'gym',
    daysPerWeek: 2,
    level: 2,
    status: 'draft',
    warmup: [{ order: 1, description: 'Trote suave', durationOrReps: '2 min' }],
    days: [
      {
        id: 'gym_test_n2_d1',
        templateId: 'gym_test_n2',
        dayNumber: 1,
        name: 'Pierna y pecho',
        blocks: [
          {
            id: 'gym_test_n2_d1_b0',
            dayId: 'gym_test_n2_d1',
            order: 0,
            muscleGroupId: 'cuadriceps',
            slots: [
              {
                id: 'slot_cuadriceps_1',
                blockId: 'gym_test_n2_d1_b0',
                order: 1,
                movementPatternId: 'dominante_rodilla',
                defaultExerciseId: 'sentadilla_barra',
                complementExerciseId: null,
                setType: 'simple',
                substitutionIds: ['sentadilla_mancuernas', 'sentadilla_hack', 'prensa_piernas', 'zancadas_mancuernas'],
              },
            ],
          },
          {
            id: 'gym_test_n2_d1_b1',
            dayId: 'gym_test_n2_d1',
            order: 1,
            muscleGroupId: 'pecho',
            slots: [
              {
                id: 'slot_pecho_1',
                blockId: 'gym_test_n2_d1_b1',
                order: 1,
                movementPatternId: 'empuje_horizontal',
                defaultExerciseId: 'press_banca',
                complementExerciseId: 'fondos_triceps',
                setType: 'bi_serie',
                substitutionIds: [],
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'calistenia_test_n1',
    trainingTypeId: 'calistenia_piso',
    daysPerWeek: 3,
    level: 1,
    status: 'draft',
    warmup: [],
    days: [
      {
        id: 'calistenia_test_n1_d1',
        templateId: 'calistenia_test_n1',
        dayNumber: 1,
        name: 'Full body',
        blocks: [
          {
            id: 'calistenia_test_n1_d1_b0',
            dayId: 'calistenia_test_n1_d1',
            order: 0,
            muscleGroupId: 'pecho',
            slots: [
              {
                id: 'slot_flexiones',
                blockId: 'calistenia_test_n1_d1_b0',
                order: 1,
                movementPatternId: 'empuje_horizontal',
                defaultExerciseId: 'flexiones_estandar',
                complementExerciseId: null,
                setType: 'simple',
                substitutionIds: [],
              },
            ],
          },
        ],
      },
    ],
  },
];

export function buildTestCatalog(): Catalog {
  return {
    trainingTypes: [
      { id: 'gym', name: 'Gym', parentId: null, hasLevels: true, hasPeriodization: true, daysOptions: [2, 3, 5], contentPending: false },
      { id: 'calistenia_piso', name: 'Calistenia — Piso', parentId: null, hasLevels: true, hasPeriodization: true, daysOptions: [3], contentPending: false },
    ],
    equipmentTypes,
    muscleGroups,
    movementPatterns,
    exercises,
    periodization,
    routineTemplates,
  };
}

export function buildTestIndex() {
  return buildCatalogIndex(buildTestCatalog());
}
