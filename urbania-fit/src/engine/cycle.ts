import { addDaysISO, daysBetween, ISODate } from './dateUtils';
import { CycleAction, CycleResolution, CycleState } from './types';

const ABSENCE_RESUME_MIN_DAYS = 5;
const ABSENCE_RESTART_MIN_DAYS = 14;
const DAYS_PER_WEEK = 7;
const WEEKS_PER_CYCLE = 4;

function wrapWeek(currentWeek: number, weeksToAdvance: number): { week: 1 | 2 | 3 | 4; rolledOver: boolean } {
  const totalSteps = currentWeek - 1 + weeksToAdvance;
  const rolledOver = totalSteps >= WEEKS_PER_CYCLE;
  const week = ((totalSteps % WEEKS_PER_CYCLE) + 1) as 1 | 2 | 3 | 4;
  return { week, rolledOver };
}

/**
 * Resuelve la semana de ciclo (Fuerza→Velocidad→Resistencia→Descarga) al abrir
 * la app, aplicando reglas de ausencia (spec §4) y avance por calendario.
 * No aplica a training types sin periodización (adulto mayor): el llamador
 * debe evitar invocar esto y usar week=null directamente en ese caso.
 */
export function computeCycleOnOpen(state: CycleState, today: ISODate): CycleResolution {
  if (state.currentWeek === null) {
    // Sin periodización (adulto mayor): no hay ciclo que resolver.
    return { week: null, action: 'none', newState: state };
  }

  const gap = state.lastWorkoutDate ? daysBetween(state.lastWorkoutDate, today) : 0;

  if (gap >= ABSENCE_RESTART_MIN_DAYS) {
    const action: CycleAction = 'cycle_restarted';
    return {
      week: 1,
      action,
      newState: {
        ...state,
        cycleStartDate: today,
        currentWeek: 1,
        weekStartDate: today,
        completedDaysThisWeek: [],
      },
    };
  }

  if (gap >= ABSENCE_RESUME_MIN_DAYS) {
    // La ausencia corta retoma en la misma semana donde quedó: NO adelanta el ciclo.
    const action: CycleAction = 'resumed_after_absence';
    return {
      week: state.currentWeek,
      action,
      newState: {
        ...state,
        weekStartDate: today,
        completedDaysThisWeek: [],
      },
    };
  }

  // Sin ausencia relevante: avance normal por calendario desde week_start_date.
  const daysSinceWeekStart = daysBetween(state.weekStartDate, today);
  const weeksAdvanced = Math.floor(daysSinceWeekStart / DAYS_PER_WEEK);

  if (weeksAdvanced <= 0) {
    return { week: state.currentWeek, action: 'none', newState: state };
  }

  const { week, rolledOver } = wrapWeek(state.currentWeek, weeksAdvanced);
  const newWeekStartDate = addDaysISO(state.weekStartDate, weeksAdvanced * DAYS_PER_WEEK);

  return {
    week,
    action: rolledOver ? 'cycle_rolled_over' : 'none',
    newState: {
      ...state,
      currentWeek: week,
      weekStartDate: newWeekStartDate,
      completedDaysThisWeek: [],
    },
  };
}
