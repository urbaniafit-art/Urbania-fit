import { generateSessionPlan } from '../sessionGenerator';
import { buildTestIndex } from './fixtures';

function periodizationGymN2() {
  return { trainingTypeId: 'gym', level: 2, week: 1, focus: 'Fuerza', sets: '4', reps: '6-8', focusLoad: 'pesado', tempo: 'controlado', restSeconds: '90-120', provisional: false };
}
function periodizationGymN3() {
  return { trainingTypeId: 'gym', level: 3, week: 1, focus: 'Fuerza', sets: '3', reps: '6-8', focusLoad: 'pesado', tempo: 'controlado', restSeconds: '120-150', provisional: false };
}
function periodizationCalisteniaCircuit() {
  return { trainingTypeId: 'calistenia_piso', level: 1, week: 3, focus: 'Resistencia', sets: '3', reps: '12-15 (circuito)', focusLoad: '', tempo: 'continuo', restSeconds: '30-45 entre ejercicios; 90 entre vueltas', provisional: false };
}

describe('generateSessionPlan', () => {
  const index = buildTestIndex();
  const gymTemplate = index.templatesById.get('gym_test_n2')!;
  const calisteniaTemplate = index.templatesById.get('calistenia_test_n1')!;

  it('arma bi-serie como principal + complemento pegados, ambos con el mismo número de sets', () => {
    const plan = generateSessionPlan({
      template: gymTemplate,
      dayNumber: 1,
      weekInCycle: 1,
      periodizationRow: periodizationGymN2(),
      userEquipment: new Set(['barra', 'peso_corporal']),
      index,
      slotFavorites: new Map(),
      variantSelections: new Map(),
      isGymLevel3: false,
    });

    const pechoItems = plan.items.filter((i) => i.slotId === 'slot_pecho_1');
    expect(pechoItems).toHaveLength(2);
    expect(pechoItems[0].role).toBe('principal');
    expect(pechoItems[0].exercise.id).toBe('press_banca');
    expect(pechoItems[0].pairedWithNext).toBe(true);
    expect(pechoItems[1].role).toBe('complemento');
    expect(pechoItems[1].exercise.id).toBe('fondos_triceps');
    expect(pechoItems[1].sets).toHaveLength(4);
    expect(pechoItems[0].sets).toHaveLength(4);
  });

  it('gym nivel 3: marca dropset en la última serie del principal y nota en la primera', () => {
    const plan = generateSessionPlan({
      template: gymTemplate,
      dayNumber: 1,
      weekInCycle: 1,
      periodizationRow: periodizationGymN3(),
      userEquipment: new Set(['barra', 'peso_corporal']),
      index,
      slotFavorites: new Map(),
      variantSelections: new Map(),
      isGymLevel3: true,
    });

    const principal = plan.items.find((i) => i.slotId === 'slot_cuadriceps_1')!;
    expect(principal.sets[0].note).toMatch(/1-3RM/);
    expect(principal.sets[principal.sets.length - 1].kind).toBe('dropset');

    // El complemento nunca lleva dropset ni nota de 1-3RM, solo el principal.
    const complemento = plan.items.find((i) => i.role === 'complemento')!;
    expect(complemento.sets.every((s) => s.kind === 'normal')).toBe(true);
  });

  it('sustituye automáticamente si el usuario no tiene el equipamiento del default', () => {
    const plan = generateSessionPlan({
      template: gymTemplate,
      dayNumber: 1,
      weekInCycle: 1,
      periodizationRow: periodizationGymN2(),
      userEquipment: new Set(['maq_hack', 'peso_corporal']), // no tiene barra
      index,
      slotFavorites: new Map(),
      variantSelections: new Map(),
      isGymLevel3: false,
    });

    const principal = plan.items.find((i) => i.slotId === 'slot_cuadriceps_1')!;
    expect(principal.exercise.id).toBe('sentadilla_hack');
    expect(principal.wasSubstituted).toBe(true);
    expect(principal.substitutedFromId).toBe('sentadilla_barra');
  });

  it('salta el slot (sesión más corta) si no hay ninguna opción con el equipamiento del usuario', () => {
    const plan = generateSessionPlan({
      template: gymTemplate,
      dayNumber: 1,
      weekInCycle: 1,
      periodizationRow: periodizationGymN2(),
      userEquipment: new Set(['polea']), // nada de piernas disponible
      index,
      slotFavorites: new Map(),
      variantSelections: new Map(),
      isGymLevel3: false,
    });

    const principal = plan.items.find((i) => i.slotId === 'slot_cuadriceps_1')!;
    expect(principal.skipped).toBe(true);
    expect(principal.sets).toHaveLength(0);
  });

  it('el favorito del slot reemplaza al default cuando es realizable', () => {
    const plan = generateSessionPlan({
      template: gymTemplate,
      dayNumber: 1,
      weekInCycle: 1,
      periodizationRow: periodizationGymN2(),
      userEquipment: new Set(['mancuernas', 'peso_corporal']),
      index,
      slotFavorites: new Map([['slot_cuadriceps_1', 'sentadilla_mancuernas']]),
      variantSelections: new Map(),
      isGymLevel3: false,
    });

    const principal = plan.items.find((i) => i.slotId === 'slot_cuadriceps_1')!;
    expect(principal.exercise.id).toBe('sentadilla_mancuernas');
    expect(principal.wasSubstituted).toBe(true);
  });

  it('aplica la variante de progresión activa sobre el ejercicio elegido (calistenia)', () => {
    const plan = generateSessionPlan({
      template: calisteniaTemplate,
      dayNumber: 1,
      weekInCycle: 1,
      periodizationRow: { trainingTypeId: 'calistenia_piso', level: 1, week: 1, focus: 'Fuerza', sets: '3', reps: '6-8', focusLoad: '', tempo: '3-1-1', restSeconds: '90', provisional: false },
      userEquipment: new Set(['peso_corporal']),
      index,
      slotFavorites: new Map(),
      variantSelections: new Map([['flexiones_group', 'flexiones_rodillas']]),
      isGymLevel3: false,
    });

    const item = plan.items.find((i) => i.slotId === 'slot_flexiones')!;
    expect(item.exercise.id).toBe('flexiones_rodillas');
  });

  it('detecta modo circuito por el texto de reps y fija rounds = sets', () => {
    const plan = generateSessionPlan({
      template: calisteniaTemplate,
      dayNumber: 1,
      weekInCycle: 3,
      periodizationRow: periodizationCalisteniaCircuit(),
      userEquipment: new Set(['peso_corporal']),
      index,
      slotFavorites: new Map(),
      variantSelections: new Map(),
      isGymLevel3: false,
    });

    expect(plan.mode).toBe('circuit');
    expect(plan.rounds).toBe(3);
  });

  it('incluye el calentamiento del template', () => {
    const plan = generateSessionPlan({
      template: gymTemplate,
      dayNumber: 1,
      weekInCycle: 1,
      periodizationRow: periodizationGymN2(),
      userEquipment: new Set(['barra', 'peso_corporal']),
      index,
      slotFavorites: new Map(),
      variantSelections: new Map(),
      isGymLevel3: false,
    });
    expect(plan.warmup).toHaveLength(1);
    expect(plan.warmup[0].description).toBe('Trote suave');
  });
});
