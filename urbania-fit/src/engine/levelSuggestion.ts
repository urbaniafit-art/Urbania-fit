import { daysBetween, ISODate } from './dateUtils';
import { LevelSuggestion } from './types';

const THREE_MONTHS_DAYS = 90;

export interface LevelTriggerInput {
  /** El usuario marcó "me resultó fácil" al cerrar la sesión (spec §4). */
  feltEasy: boolean;
  /**
   * Inicio de la racha continua en el nivel actual. El llamador es
   * responsable de reiniciar este valor a `today` cuando el ciclo se
   * reinicia por ausencia ≥14 días (computeCycleOnOpen action
   * 'cycle_restarted'): una racha interrumpida así no cuenta como continua.
   */
  levelStartedAt: ISODate;
  today: ISODate;
}

/**
 * Evalúa los dos triggers de sugerencia de subida de nivel. Nunca cambia el
 * nivel por sí sola — solo informa; subir de nivel es siempre decisión del
 * usuario (spec §4). Puede devolver ambos triggers a la vez. El llamador
 * decide si ya se sugirió antes (tabla level_suggestion_events) para no
 * repetir la misma notificación.
 */
export function evaluateTriggers(input: LevelTriggerInput): LevelSuggestion[] {
  const suggestions: LevelSuggestion[] = [];

  if (input.feltEasy) {
    suggestions.push({ trigger: 'felt_easy', suggestedAt: input.today });
  }

  if (daysBetween(input.levelStartedAt, input.today) >= THREE_MONTHS_DAYS) {
    suggestions.push({ trigger: 'three_months', suggestedAt: input.today });
  }

  return suggestions;
}
