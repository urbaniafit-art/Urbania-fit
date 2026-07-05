import { parseLeadingSeconds } from './planningUtils';
import { Exercise, PlannedExercise, SessionPlan } from './types';

export type TraversalStep =
  | { kind: 'set'; itemIndex: number; setIndex: number }
  | { kind: 'rest'; seconds: number; label: string };

export interface SetLogEntry {
  itemIndex: number;
  setIndex: number;
  repsDone: number | null;
  weightKg: number | null;
}

export type PlayerPhase = 'warmup' | 'set' | 'resting' | 'summary' | 'finished' | 'abandoned';

export interface PlayerState {
  plan: SessionPlan;
  traversal: TraversalStep[];
  phase: PlayerPhase;
  warmupStepIndex: number;
  /** Índice en `traversal`; válido cuando phase es 'set' o 'resting'. */
  position: number;
  paused: boolean;
  restEndsAt: number | null;
  restRemainingMsWhenPaused: number | null;
  log: SetLogEntry[];
  feltEasy: boolean;
}

export type PlayerEvent =
  | { type: 'WARMUP_STEP_DONE' }
  | { type: 'SET_DONE'; repsDone: number | null; weightKg: number | null }
  | { type: 'REST_FINISHED' }
  | { type: 'SKIP_REST' }
  | { type: 'SUBSTITUTE_FOR_SESSION'; itemIndex: number; exercise: Exercise }
  | { type: 'SKIP_EXERCISE'; itemIndex: number }
  | { type: 'PAUSE' }
  | { type: 'RESUME' }
  | { type: 'ABANDON' }
  | { type: 'FINISH'; feltEasy: boolean };

/**
 * Traduce el plan estático a la secuencia real de pasos que recorre el
 * player. La bi/super-serie se intercala por número de serie
 * (A1,B1,descanso,A2,B2,descanso...), no "todas las de A y después las de B":
 * así es como se ejecuta un bi-serie/super-serie en el gimnasio (spec §5.5).
 * El modo circuito (calistenia semana 3) recorre todos los ejercicios una
 * vuelta a la vez.
 */
export function buildTraversal(plan: SessionPlan): TraversalStep[] {
  const steps: TraversalStep[] = [];
  const items = plan.items;

  if (plan.mode === 'circuit') {
    const rounds = plan.rounds ?? 1;
    const activeIndices = items.map((_, idx) => idx).filter((idx) => !items[idx].skipped);

    for (let round = 0; round < rounds; round++) {
      activeIndices.forEach((itemIndex, i) => {
        const item = items[itemIndex];
        if (round >= item.sets.length) return;
        steps.push({ kind: 'set', itemIndex, setIndex: round });

        const isLastInRound = i === activeIndices.length - 1;
        const isLastRound = round === rounds - 1;
        if (!(isLastInRound && isLastRound)) {
          steps.push({
            kind: 'rest',
            seconds: parseLeadingSeconds(item.restSeconds),
            label: isLastInRound ? 'Descanso entre vueltas' : 'Descanso entre ejercicios',
          });
        }
      });
    }
    return steps;
  }

  let i = 0;
  while (i < items.length) {
    const item = items[i];
    if (item.skipped) {
      i += 1;
      continue;
    }

    const complement = item.pairedWithNext ? items[i + 1] : undefined;
    if (complement && !complement.skipped) {
      const setCount = Math.min(item.sets.length, complement.sets.length);
      for (let s = 0; s < setCount; s++) {
        steps.push({ kind: 'set', itemIndex: i, setIndex: s });
        steps.push({ kind: 'set', itemIndex: i + 1, setIndex: s });
        const isLastOverall = isLastActiveItem(items, i + 1) && s === setCount - 1;
        if (!isLastOverall) {
          steps.push({ kind: 'rest', seconds: parseLeadingSeconds(item.restSeconds), label: 'Descanso' });
        }
      }
      i += 2;
    } else {
      for (let s = 0; s < item.sets.length; s++) {
        steps.push({ kind: 'set', itemIndex: i, setIndex: s });
        const isLastOverall = isLastActiveItem(items, i) && s === item.sets.length - 1;
        if (!isLastOverall) {
          steps.push({ kind: 'rest', seconds: parseLeadingSeconds(item.restSeconds), label: 'Descanso' });
        }
      }
      i += 1;
    }
  }
  return steps;
}

function isLastActiveItem(items: PlannedExercise[], itemIndex: number): boolean {
  for (let j = itemIndex + 1; j < items.length; j++) {
    if (!items[j].skipped) return false;
  }
  return true;
}

/** Reconstruye `position` tras un cambio estructural (skip): primer paso 'set' aún no registrado en el log. */
function findPositionForCompletedCount(traversal: TraversalStep[], completedSetCount: number): number {
  let seenSets = 0;
  for (let idx = 0; idx < traversal.length; idx++) {
    if (traversal[idx].kind === 'set') {
      if (seenSets === completedSetCount) return idx;
      seenSets += 1;
    }
  }
  return traversal.length;
}

export function createInitialPlayerState(plan: SessionPlan): PlayerState {
  const traversal = buildTraversal(plan);
  const hasWarmup = plan.warmup.length > 0;
  return {
    plan,
    traversal,
    phase: hasWarmup ? 'warmup' : traversal.length > 0 ? 'set' : 'summary',
    warmupStepIndex: 0,
    position: 0,
    paused: false,
    restEndsAt: null,
    restRemainingMsWhenPaused: null,
    log: [],
    feltEasy: false,
  };
}

export function playerReducer(state: PlayerState, event: PlayerEvent, now: number = Date.now()): PlayerState {
  switch (event.type) {
    case 'WARMUP_STEP_DONE': {
      if (state.phase !== 'warmup') return state;
      const nextIndex = state.warmupStepIndex + 1;
      if (nextIndex >= state.plan.warmup.length) {
        return {
          ...state,
          warmupStepIndex: nextIndex,
          phase: state.traversal.length > 0 ? 'set' : 'summary',
          position: 0,
        };
      }
      return { ...state, warmupStepIndex: nextIndex };
    }

    case 'SET_DONE': {
      if (state.phase !== 'set') return state;
      const current = state.traversal[state.position];
      if (!current || current.kind !== 'set') return state;

      const log = [
        ...state.log,
        {
          itemIndex: current.itemIndex,
          setIndex: current.setIndex,
          repsDone: event.repsDone,
          weightKg: event.weightKg,
        },
      ];

      const nextPosition = state.position + 1;
      const nextStep = state.traversal[nextPosition];

      if (!nextStep) {
        return { ...state, log, phase: 'summary', position: nextPosition };
      }
      if (nextStep.kind === 'rest') {
        return {
          ...state,
          log,
          phase: 'resting',
          position: nextPosition,
          restEndsAt: now + nextStep.seconds * 1000,
        };
      }
      return { ...state, log, position: nextPosition };
    }

    case 'REST_FINISHED':
    case 'SKIP_REST': {
      if (state.phase !== 'resting') return state;
      const nextPosition = state.position + 1;
      const nextStep = state.traversal[nextPosition];
      return {
        ...state,
        position: nextPosition,
        restEndsAt: null,
        restRemainingMsWhenPaused: null,
        paused: false,
        phase: nextStep ? 'set' : 'summary',
      };
    }

    case 'PAUSE': {
      if (state.paused || state.phase !== 'resting' || state.restEndsAt === null) {
        return { ...state, paused: true };
      }
      return {
        ...state,
        paused: true,
        restRemainingMsWhenPaused: Math.max(0, state.restEndsAt - now),
        restEndsAt: null,
      };
    }

    case 'RESUME': {
      if (!state.paused) return state;
      if (state.phase === 'resting' && state.restRemainingMsWhenPaused !== null) {
        return {
          ...state,
          paused: false,
          restEndsAt: now + state.restRemainingMsWhenPaused,
          restRemainingMsWhenPaused: null,
        };
      }
      return { ...state, paused: false };
    }

    case 'SUBSTITUTE_FOR_SESSION': {
      const items = state.plan.items.map((item, idx) => {
        if (idx !== event.itemIndex) return item;
        return {
          ...item,
          exercise: event.exercise,
          wasSubstituted: true,
          substitutedFromId: item.exercise.id,
        };
      });
      return { ...state, plan: { ...state.plan, items } };
    }

    case 'SKIP_EXERCISE': {
      const target = state.plan.items[event.itemIndex];
      if (!target) return state;

      const complementIndex = target.pairedWithNext ? event.itemIndex + 1 : null;
      const items = state.plan.items.map((item, idx) => {
        if (idx === event.itemIndex || idx === complementIndex) {
          return { ...item, skipped: true, sets: [] };
        }
        return item;
      });
      const newPlan = { ...state.plan, items };
      const newTraversal = buildTraversal(newPlan);
      const newPosition = findPositionForCompletedCount(newTraversal, state.log.length);
      const nextStep = newTraversal[newPosition];

      return {
        ...state,
        plan: newPlan,
        traversal: newTraversal,
        position: newPosition,
        phase: nextStep ? 'set' : 'summary',
        restEndsAt: null,
        restRemainingMsWhenPaused: null,
      };
    }

    case 'ABANDON':
      return { ...state, phase: 'abandoned' };

    case 'FINISH':
      if (state.phase !== 'summary') return state;
      return { ...state, phase: 'finished', feltEasy: event.feltEasy };

    default:
      return state;
  }
}
