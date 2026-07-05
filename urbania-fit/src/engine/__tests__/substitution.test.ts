import { canPerform, firstAvailableSubstitute, getVariantOptions } from '../substitution';
import { buildTestIndex } from './fixtures';

describe('canPerform', () => {
  const index = buildTestIndex();

  it('true si el usuario tiene el equipamiento exacto', () => {
    const barra = index.exercisesById.get('sentadilla_barra')!;
    expect(canPerform(barra, new Set(['barra']), index)).toBe(true);
  });

  it('true si el usuario tiene un equipamiento equivalente', () => {
    const barra = index.exercisesById.get('sentadilla_barra')!;
    expect(canPerform(barra, new Set(['mancuernas']), index)).toBe(true);
  });

  it('false si no tiene ni el equipamiento ni un equivalente', () => {
    const barra = index.exercisesById.get('sentadilla_barra')!;
    expect(canPerform(barra, new Set(['polea']), index)).toBe(false);
  });
});

describe('getVariantOptions — gym (mínimo 4, sin fallback de progresión)', () => {
  const index = buildTestIndex();
  const slot = index.slotsById.get('slot_cuadriceps_1')!;

  it('filtra por patrón + grupo muscular + complejidad ±1, descartando patrón distinto', () => {
    const options = getVariantOptions({
      slot,
      currentExerciseId: slot.defaultExerciseId,
      userEquipment: new Set(['barra', 'mancuernas', 'maq_prensa', 'maq_hack']),
      index,
      minimumRequired: 4,
      allowProgressionFallback: false,
    });
    const ids = options.map((o) => o.exercise.id);
    // zancadas_mancuernas es patrón distinto (unilateral_pierna) -> excluido pese a tener equipamiento.
    expect(ids).not.toContain('zancadas_mancuernas');
    expect(ids).toEqual(expect.arrayContaining(['sentadilla_mancuernas', 'sentadilla_hack', 'prensa_piernas']));
  });

  it('marca available=false cuando el usuario no tiene el equipamiento ni equivalente', () => {
    const options = getVariantOptions({
      slot,
      currentExerciseId: slot.defaultExerciseId,
      userEquipment: new Set(['mancuernas']), // no tiene maquinas
      index,
      minimumRequired: 4,
      allowProgressionFallback: false,
    });
    const hack = options.find((o) => o.exercise.id === 'sentadilla_hack');
    const prensa = options.find((o) => o.exercise.id === 'prensa_piernas');
    expect(hack?.available).toBe(false);
    expect(prensa?.available).toBe(false);
    // sigue apareciendo en la lista (para mostrarse deshabilitado), no se filtra.
    expect(hack).toBeDefined();
  });

  it('respeta el orden oficial de prioridad (Opción 1→4)', () => {
    const options = getVariantOptions({
      slot,
      currentExerciseId: slot.defaultExerciseId,
      userEquipment: new Set(['barra', 'mancuernas', 'maq_prensa', 'maq_hack']),
      index,
      minimumRequired: 4,
      allowProgressionFallback: false,
    });
    expect(options[0].exercise.id).toBe('sentadilla_mancuernas');
    expect(options[0].priority).toBe(1);
  });
});

describe('getVariantOptions — calistenia (mínimo 2, con fallback de progresión)', () => {
  const index = buildTestIndex();
  const slot = index.slotsById.get('slot_flexiones')!;

  it('sin sustituciones disponibles, completa con variantes de progresión', () => {
    const options = getVariantOptions({
      slot,
      currentExerciseId: 'flexiones_estandar',
      userEquipment: new Set(['peso_corporal']),
      index,
      minimumRequired: 2,
      allowProgressionFallback: true,
    });
    expect(options.length).toBeGreaterThanOrEqual(2);
    expect(options.every((o) => o.kind === 'progression')).toBe(true);
    const ids = options.map((o) => o.exercise.id);
    expect(ids).toEqual(expect.arrayContaining(['flexiones_rodillas', 'flexiones_diamante']));
  });
});

describe('firstAvailableSubstitute', () => {
  const index = buildTestIndex();
  const slot = index.slotsById.get('slot_cuadriceps_1')!;

  it('devuelve el primero disponible por prioridad', () => {
    const result = firstAvailableSubstitute(slot, new Set(['maq_hack']), index);
    expect(result?.id).toBe('sentadilla_hack');
  });

  it('null si ningún sustituto es realizable (spec §7: el slot se salta)', () => {
    const result = firstAvailableSubstitute(slot, new Set(['polea']), index);
    expect(result).toBeNull();
  });
});
