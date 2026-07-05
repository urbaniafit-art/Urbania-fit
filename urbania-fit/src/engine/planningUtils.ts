/**
 * El seed expresa series/descansos como texto ("3", "2-3", "30-45 entre
 * ejercicios; 90 entre vueltas") porque los documentos del entrenador los
 * dejan así (ver spec §9.1: reps de gym por semana quedan cualitativas hasta
 * que el entrenador defina números). Estos parsers extraen el primer número
 * como valor concreto por defecto para planificar/temporizar, mientras el
 * texto completo se conserva sin tocar para mostrarlo en la UI.
 */

/** Primer entero encontrado en el texto (ej. "2-3" → 2, "3" → 3). Fallback 1 si no hay número. */
export function parseLeadingInt(text: string, fallback = 1): number {
  const match = text.match(/\d+/);
  return match ? parseInt(match[0], 10) : fallback;
}

/** Primer entero encontrado, en segundos (ej. "90-120" → 90, "30-45 entre ejercicios; 90 entre vueltas" → 30). */
export function parseLeadingSeconds(text: string, fallback = 60): number {
  return parseLeadingInt(text, fallback);
}
