import { evaluateTriggers } from '../levelSuggestion';

describe('evaluateTriggers', () => {
  it('sugiere por "me resultó fácil" sin importar cuánto lleva en el nivel', () => {
    const result = evaluateTriggers({ feltEasy: true, levelStartedAt: '2026-06-01', today: '2026-06-15' });
    expect(result).toContainEqual({ trigger: 'felt_easy', suggestedAt: '2026-06-15' });
  });

  it('no sugiere nada si no hubo felt_easy y aún no pasaron 90 días', () => {
    const result = evaluateTriggers({ feltEasy: false, levelStartedAt: '2026-06-01', today: '2026-07-01' });
    expect(result).toHaveLength(0);
  });

  it('sugiere por 3 meses continuos (90 días) en el nivel', () => {
    const result = evaluateTriggers({ feltEasy: false, levelStartedAt: '2026-01-01', today: '2026-04-01' });
    expect(result).toContainEqual({ trigger: 'three_months', suggestedAt: '2026-04-01' });
  });

  it('puede disparar ambos triggers a la vez', () => {
    const result = evaluateTriggers({ feltEasy: true, levelStartedAt: '2026-01-01', today: '2026-04-01' });
    expect(result).toHaveLength(2);
  });

  it('nunca cambia el nivel por sí sola: solo devuelve sugerencias, no una decisión', () => {
    const result = evaluateTriggers({ feltEasy: true, levelStartedAt: '2026-01-01', today: '2026-04-01' });
    for (const s of result) {
      expect(s).not.toHaveProperty('decision');
      expect(s).not.toHaveProperty('newLevel');
    }
  });
});
