import { buildTraversal, createInitialPlayerState, playerReducer } from '../sessionPlayer';
import { Exercise, PlannedExercise, SessionPlan } from '../types';

function fakeExercise(id: string): Exercise {
  return {
    id,
    name: id,
    movementPatternId: 'dominante_rodilla',
    primaryMuscleGroupId: 'cuadriceps',
    synergistMuscleIds: [],
    equipmentTypeId: 'barra',
    complexity: 'media',
    progressionGroupId: null,
    progressionOrder: null,
    instructions: '',
    commonErrors: '',
    videoPlaceholder: '',
    imageKey: null,
    videoKey: null,
    isDraft: true,
  };
}

function plannedItem(overrides: Partial<PlannedExercise> & { exerciseId: string; setCount: number }): PlannedExercise {
  return {
    slotId: 'slot_x',
    order: 0,
    exercise: fakeExercise(overrides.exerciseId),
    role: 'principal',
    wasSubstituted: false,
    substitutedFromId: null,
    skipped: false,
    sets: Array.from({ length: overrides.setCount }, (_, i) => ({
      setNumber: i + 1,
      kind: 'normal' as const,
      targetReps: '8',
    })),
    restSeconds: '90',
    pairedWithNext: false,
    ...overrides,
  };
}

function basePlan(items: PlannedExercise[], mode: 'standard' | 'circuit' = 'standard', rounds?: number): SessionPlan {
  return {
    templateId: 'tpl',
    dayNumber: 1,
    weekInCycle: 1,
    focus: 'Fuerza',
    warmup: [],
    items,
    mode,
    rounds,
  };
}

describe('buildTraversal — standard mode', () => {
  it('intercala bi-serie por número de serie: A1,B1,descanso,A2,B2 (sin descanso al final)', () => {
    const principal = plannedItem({ exerciseId: 'A', setCount: 2, pairedWithNext: true });
    const complemento = plannedItem({ exerciseId: 'B', setCount: 2, role: 'complemento' });
    const plan = basePlan([principal, complemento]);

    const traversal = buildTraversal(plan);
    expect(traversal).toEqual([
      { kind: 'set', itemIndex: 0, setIndex: 0 },
      { kind: 'set', itemIndex: 1, setIndex: 0 },
      { kind: 'rest', seconds: 90, label: 'Descanso' },
      { kind: 'set', itemIndex: 0, setIndex: 1 },
      { kind: 'set', itemIndex: 1, setIndex: 1 },
    ]);
  });

  it('ejercicio simple: descanso entre cada serie, ninguno al final de la sesión', () => {
    const item = plannedItem({ exerciseId: 'A', setCount: 2 });
    const plan = basePlan([item]);
    const traversal = buildTraversal(plan);
    expect(traversal).toEqual([
      { kind: 'set', itemIndex: 0, setIndex: 0 },
      { kind: 'rest', seconds: 90, label: 'Descanso' },
      { kind: 'set', itemIndex: 0, setIndex: 1 },
    ]);
  });

  it('excluye del recorrido los items marcados skipped', () => {
    const item0 = plannedItem({ exerciseId: 'A', setCount: 1 });
    const item1 = plannedItem({ exerciseId: 'B', setCount: 1, skipped: true, sets: [] });
    const item2 = plannedItem({ exerciseId: 'C', setCount: 1 });
    const traversal = buildTraversal(basePlan([item0, item1, item2]));
    expect(traversal).toEqual([
      { kind: 'set', itemIndex: 0, setIndex: 0 },
      { kind: 'rest', seconds: 90, label: 'Descanso' },
      { kind: 'set', itemIndex: 2, setIndex: 0 },
    ]);
  });
});

describe('buildTraversal — modo circuito', () => {
  it('recorre todos los ejercicios ronda por ronda con descanso corto entre ejercicios y largo entre vueltas', () => {
    const items = [
      plannedItem({ exerciseId: 'A', setCount: 2, restSeconds: '30' }),
      plannedItem({ exerciseId: 'B', setCount: 2, restSeconds: '30' }),
    ];
    const traversal = buildTraversal(basePlan(items, 'circuit', 2));
    expect(traversal).toEqual([
      { kind: 'set', itemIndex: 0, setIndex: 0 },
      { kind: 'rest', seconds: 30, label: 'Descanso entre ejercicios' },
      { kind: 'set', itemIndex: 1, setIndex: 0 },
      { kind: 'rest', seconds: 30, label: 'Descanso entre vueltas' },
      { kind: 'set', itemIndex: 0, setIndex: 1 },
      { kind: 'rest', seconds: 30, label: 'Descanso entre ejercicios' },
      { kind: 'set', itemIndex: 1, setIndex: 1 },
    ]);
  });
});

describe('playerReducer', () => {
  it('WARMUP_STEP_DONE avanza el calentamiento y luego pasa a la primera serie', () => {
    const plan = basePlan([plannedItem({ exerciseId: 'A', setCount: 1 })]);
    plan.warmup = [{ order: 1, description: 'Trote', durationOrReps: '1 min' }];
    let state = createInitialPlayerState(plan);
    expect(state.phase).toBe('warmup');

    state = playerReducer(state, { type: 'WARMUP_STEP_DONE' });
    expect(state.phase).toBe('set');
    expect(state.position).toBe(0);
  });

  it('SET_DONE en un par bi-serie no inserta descanso entre A y B, solo al cerrar la unidad', () => {
    const principal = plannedItem({ exerciseId: 'A', setCount: 2, pairedWithNext: true });
    const complemento = plannedItem({ exerciseId: 'B', setCount: 2, role: 'complemento' });
    let state = createInitialPlayerState(basePlan([principal, complemento]));

    state = playerReducer(state, { type: 'SET_DONE', repsDone: 8, weightKg: 40 }, 1000);
    expect(state.phase).toBe('set'); // sigue en B, sin descanso
    expect(state.position).toBe(1);

    state = playerReducer(state, { type: 'SET_DONE', repsDone: 8, weightKg: 20 }, 1000);
    expect(state.phase).toBe('resting');
    expect(state.restEndsAt).toBe(1000 + 90_000);

    state = playerReducer(state, { type: 'REST_FINISHED' }, 2000);
    expect(state.phase).toBe('set');
    expect(state.position).toBe(3);
  });

  it('termina en summary tras la última serie', () => {
    let state = createInitialPlayerState(basePlan([plannedItem({ exerciseId: 'A', setCount: 1 })]));
    state = playerReducer(state, { type: 'SET_DONE', repsDone: 10, weightKg: null });
    expect(state.phase).toBe('summary');
    expect(state.log).toEqual([{ itemIndex: 0, setIndex: 0, repsDone: 10, weightKg: null }]);
  });

  it('PAUSE/RESUME conserva el tiempo de descanso restante', () => {
    let state = createInitialPlayerState(basePlan([plannedItem({ exerciseId: 'A', setCount: 2 })]));
    state = playerReducer(state, { type: 'SET_DONE', repsDone: 10, weightKg: null }, 0);
    expect(state.phase).toBe('resting');
    expect(state.restEndsAt).toBe(90_000);

    state = playerReducer(state, { type: 'PAUSE' }, 500);
    expect(state.paused).toBe(true);
    expect(state.restRemainingMsWhenPaused).toBe(89_500);
    expect(state.restEndsAt).toBeNull();

    state = playerReducer(state, { type: 'RESUME' }, 10_000);
    expect(state.paused).toBe(false);
    expect(state.restEndsAt).toBe(10_000 + 89_500);
  });

  it('SUBSTITUTE_FOR_SESSION cambia el ejercicio del item sin alterar el recorrido', () => {
    let state = createInitialPlayerState(basePlan([plannedItem({ exerciseId: 'A', setCount: 1 })]));
    const newExercise = fakeExercise('A_sustituto');
    state = playerReducer(state, { type: 'SUBSTITUTE_FOR_SESSION', itemIndex: 0, exercise: newExercise });
    expect(state.plan.items[0].exercise.id).toBe('A_sustituto');
    expect(state.plan.items[0].wasSubstituted).toBe(true);
    expect(state.plan.items[0].substitutedFromId).toBe('A');
    expect(state.traversal).toHaveLength(1);
  });

  it('SKIP_EXERCISE excluye el item restante y reanuda en el siguiente sin perder el log', () => {
    const items = [
      plannedItem({ exerciseId: 'A', setCount: 1 }),
      plannedItem({ exerciseId: 'B', setCount: 1 }),
      plannedItem({ exerciseId: 'C', setCount: 1 }),
    ];
    let state = createInitialPlayerState(basePlan(items));

    state = playerReducer(state, { type: 'SET_DONE', repsDone: 8, weightKg: null }, 0); // completa A
    expect(state.phase).toBe('resting');
    state = playerReducer(state, { type: 'REST_FINISHED' }, 1000); // pasa a B

    state = playerReducer(state, { type: 'SKIP_EXERCISE', itemIndex: 1 }); // saltea B (ocupada, etc.)
    expect(state.plan.items[1].skipped).toBe(true);
    expect(state.phase).toBe('set');
    expect(state.log).toHaveLength(1); // el set de A sigue registrado
    const current = state.traversal[state.position];
    expect(current).toEqual({ kind: 'set', itemIndex: 2, setIndex: 0 }); // ahora apunta a C
  });

  it('ABANDON y FINISH cierran la sesión', () => {
    let state = createInitialPlayerState(basePlan([plannedItem({ exerciseId: 'A', setCount: 1 })]));
    state = playerReducer(state, { type: 'SET_DONE', repsDone: 8, weightKg: null });
    expect(state.phase).toBe('summary');
    state = playerReducer(state, { type: 'FINISH', feltEasy: true });
    expect(state.phase).toBe('finished');
    expect(state.feltEasy).toBe(true);
  });
});
