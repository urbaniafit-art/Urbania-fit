import { create } from 'zustand';

import { getRepos } from '@/data/repositories';
import { createInitialPlayerState, PlayerEvent, PlayerState, playerReducer, SessionPlan } from '@/engine';

interface SessionState {
  sessionId: string | null;
  userId: string | null;
  player: PlayerState | null;
  startedAtMs: number | null;
  start: (userId: string, plan: SessionPlan) => Promise<void>;
  /** Intenta recuperar una sesión in_progress; true si encontró una. */
  resume: (userId: string) => Promise<boolean>;
  dispatch: (event: PlayerEvent) => void;
  finish: (feltEasy: boolean) => Promise<void>;
  abandon: () => Promise<void>;
  clear: () => void;
}

export const useSessionStore = create<SessionState>((set, get) => ({
  sessionId: null,
  userId: null,
  player: null,
  startedAtMs: null,

  async start(userId, plan) {
    const sessionId = await getRepos().session.createSession({ userId, plan });
    set({ sessionId, userId, player: createInitialPlayerState(plan), startedAtMs: Date.now() });
  },

  async resume(userId) {
    const existing = await getRepos().session.getInProgressSession(userId);
    if (!existing) return false;
    set({
      sessionId: existing.id,
      userId,
      player: createInitialPlayerState(existing.plan),
      startedAtMs: Date.now(),
    });
    return true;
  },

  dispatch(event) {
    const { player, sessionId } = get();
    if (!player || !sessionId) return;

    const next = playerReducer(player, event);
    set({ player: next });

    const repos = getRepos();
    if (event.type === 'SET_DONE') {
      const current = player.traversal[player.position];
      if (current?.kind === 'set') {
        void repos.session.recordSet({
          sessionId,
          itemOrder: current.itemIndex,
          setNumber: current.setIndex + 1,
          repsDone: event.repsDone,
          weightKg: event.weightKg,
          restTakenSeconds: null,
        });
      }
    }
    if (event.type === 'SUBSTITUTE_FOR_SESSION' || event.type === 'SKIP_EXERCISE') {
      void repos.session.updateSessionPlanSnapshot(sessionId, next.plan);
    }
  },

  async finish(feltEasy) {
    const { sessionId, startedAtMs } = get();
    if (!sessionId) return;
    const durationSeconds = startedAtMs ? Math.round((Date.now() - startedAtMs) / 1000) : 0;
    await getRepos().session.completeSession(sessionId, { durationSeconds, feltEasy });
    get().dispatch({ type: 'FINISH', feltEasy });
  },

  async abandon() {
    const { sessionId } = get();
    if (!sessionId) return;
    await getRepos().session.abandonSession(sessionId);
    get().dispatch({ type: 'ABANDON' });
  },

  clear() {
    set({ sessionId: null, userId: null, player: null, startedAtMs: null });
  },
}));
