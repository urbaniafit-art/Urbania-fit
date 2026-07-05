import { computeCycleOnOpen } from '../cycle';
import { CycleState } from '../types';

function state(overrides: Partial<CycleState> = {}): CycleState {
  return {
    userId: 'u1',
    routineTemplateId: 'gym_test_n2',
    cycleStartDate: '2026-01-01',
    currentWeek: 2,
    weekStartDate: '2026-01-08',
    lastWorkoutDate: '2026-01-10',
    levelStartedAt: '2025-10-01',
    completedDaysThisWeek: [1],
    ...overrides,
  };
}

describe('computeCycleOnOpen', () => {
  it('sin periodización (adulto mayor): week siempre null, sin acción', () => {
    const s = state({ currentWeek: null });
    const result = computeCycleOnOpen(s, '2026-02-01');
    expect(result.week).toBeNull();
    expect(result.action).toBe('none');
    expect(result.newState).toBe(s);
  });

  it('menos de 5 días de ausencia: sin efecto, semana no cambia', () => {
    const s = state({ lastWorkoutDate: '2026-01-08', weekStartDate: '2026-01-08' });
    const result = computeCycleOnOpen(s, '2026-01-11'); // gap 3 días, 3 días desde weekStart
    expect(result.action).toBe('none');
    expect(result.week).toBe(2);
    expect(result.newState.weekStartDate).toBe('2026-01-08');
  });

  it('ausencia de 5 a 13 días: retoma en la misma semana, no adelanta el ciclo', () => {
    const s = state({ currentWeek: 2, lastWorkoutDate: '2026-01-01', weekStartDate: '2026-01-01' });
    const result = computeCycleOnOpen(s, '2026-01-10'); // gap = 9 días
    expect(result.action).toBe('resumed_after_absence');
    expect(result.week).toBe(2);
    expect(result.newState.currentWeek).toBe(2);
    expect(result.newState.weekStartDate).toBe('2026-01-10');
    expect(result.newState.completedDaysThisWeek).toEqual([]);
  });

  it('ausencia exacta de 13 días todavía retoma (límite inferior de reinicio es 14)', () => {
    const s = state({ lastWorkoutDate: '2026-01-01' });
    const result = computeCycleOnOpen(s, '2026-01-14'); // gap 13
    expect(result.action).toBe('resumed_after_absence');
  });

  it('ausencia de 14+ días: reinicia el ciclo completo en Semana 1 - Fuerza', () => {
    const s = state({ currentWeek: 3, lastWorkoutDate: '2026-01-01' });
    const result = computeCycleOnOpen(s, '2026-01-15'); // gap 14
    expect(result.action).toBe('cycle_restarted');
    expect(result.week).toBe(1);
    expect(result.newState.currentWeek).toBe(1);
    expect(result.newState.cycleStartDate).toBe('2026-01-15');
    expect(result.newState.weekStartDate).toBe('2026-01-15');
  });

  it('avanza una semana por calendario sin ausencia (7+ días desde week_start_date)', () => {
    const s = state({ currentWeek: 1, lastWorkoutDate: '2026-01-09', weekStartDate: '2026-01-01' });
    const result = computeCycleOnOpen(s, '2026-01-09'); // gap 0, pero 8 días desde weekStart
    expect(result.action).toBe('none');
    expect(result.week).toBe(2);
    expect(result.newState.weekStartDate).toBe('2026-01-08');
  });

  it('fin de ciclo de 4 semanas: reinicia automáticamente a Semana 1', () => {
    const s = state({ currentWeek: 4, lastWorkoutDate: '2026-01-09', weekStartDate: '2026-01-01' });
    const result = computeCycleOnOpen(s, '2026-01-09'); // 8 días desde weekStart, semana 4 -> 1
    expect(result.action).toBe('cycle_rolled_over');
    expect(result.week).toBe(1);
  });
});
