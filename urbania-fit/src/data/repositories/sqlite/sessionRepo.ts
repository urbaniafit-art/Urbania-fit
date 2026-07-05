import { getDb } from '@/data/db/client';
import { generateId } from '@/data/db/id';
import type { ISessionRepo } from '@/data/repositories/interfaces';
import type { SessionPlan, SessionStatus } from '@/engine/types';

export const sqliteSessionRepo: ISessionRepo = {
  async createSession({ userId, plan }): Promise<string> {
    const db = await getDb();
    const sessionId = generateId();
    const startedAt = new Date().toISOString();

    await db.withTransactionAsync(async () => {
      await db.runAsync(
        `INSERT INTO workout_sessions (
           id, user_id, template_id, day_number, week_in_cycle, focus, started_at, status, plan_snapshot
         ) VALUES (?, ?, ?, ?, ?, ?, ?, 'in_progress', ?)`,
        [
          sessionId,
          userId,
          plan.templateId,
          plan.dayNumber,
          plan.weekInCycle,
          plan.focus,
          startedAt,
          JSON.stringify(plan),
        ]
      );

      // Espejo normalizado (historial + gráficos de progreso): session_exercises/
      // session_sets. El snapshot de arriba es la fuente de verdad para recuperar
      // el player exacto (warmup/modo circuito/pairedWithNext); estas filas son
      // para consultas (peso y reps por serie a lo largo del tiempo).
      for (const item of plan.items) {
        const sessionExerciseId = generateId();
        await db.runAsync(
          `INSERT INTO session_exercises (
             id, session_id, slot_id, item_order, exercise_id, role, was_substituted, substituted_from_id, skipped
           ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            sessionExerciseId,
            sessionId,
            item.slotId,
            item.order,
            item.exercise.id,
            item.role,
            item.wasSubstituted ? 1 : 0,
            item.substitutedFromId,
            item.skipped ? 1 : 0,
          ]
        );

        for (const set of item.sets) {
          await db.runAsync(
            `INSERT INTO session_sets (id, session_exercise_id, set_number, set_kind, target_reps)
             VALUES (?, ?, ?, ?, ?)`,
            [generateId(), sessionExerciseId, set.setNumber, set.kind, set.targetReps]
          );
        }
      }
    });

    return sessionId;
  },

  async updateSessionPlanSnapshot(sessionId: string, plan: SessionPlan): Promise<void> {
    const db = await getDb();
    await db.runAsync(`UPDATE workout_sessions SET plan_snapshot = ? WHERE id = ?`, [
      JSON.stringify(plan),
      sessionId,
    ]);
  },

  async completeSession(sessionId, { durationSeconds, feltEasy, notes }): Promise<void> {
    const db = await getDb();
    await db.runAsync(
      `UPDATE workout_sessions
       SET status = 'completed', completed_at = ?, duration_seconds = ?, felt_easy = ?, notes = ?
       WHERE id = ?`,
      [new Date().toISOString(), durationSeconds, feltEasy ? 1 : 0, notes ?? '', sessionId]
    );
  },

  async abandonSession(sessionId: string): Promise<void> {
    const db = await getDb();
    await db.runAsync(`UPDATE workout_sessions SET status = 'abandoned', completed_at = ? WHERE id = ?`, [
      new Date().toISOString(),
      sessionId,
    ]);
  },

  async recordSet({ sessionId, itemOrder, setNumber, repsDone, weightKg, restTakenSeconds }): Promise<void> {
    const db = await getDb();
    await db.runAsync(
      `UPDATE session_sets
       SET reps_done = ?, weight_kg = ?, rest_taken_seconds = ?, completed_at = ?
       WHERE set_number = ? AND session_exercise_id = (
         SELECT id FROM session_exercises WHERE session_id = ? AND item_order = ?
       )`,
      [repsDone, weightKg, restTakenSeconds, new Date().toISOString(), setNumber, sessionId, itemOrder]
    );
  },

  async getInProgressSession(userId: string): Promise<{ id: string; plan: SessionPlan } | null> {
    const db = await getDb();
    const row = await db.getFirstAsync<{ id: string; plan_snapshot: string }>(
      `SELECT id, plan_snapshot FROM workout_sessions
       WHERE user_id = ? AND status = 'in_progress' ORDER BY started_at DESC LIMIT 1`,
      [userId]
    );
    if (!row) return null;
    return { id: row.id, plan: JSON.parse(row.plan_snapshot) as SessionPlan };
  },

  async listHistory(userId: string, limit = 50) {
    const db = await getDb();
    const rows = await db.getAllAsync<{
      id: string;
      template_id: string;
      day_number: number;
      focus: string;
      started_at: string;
      completed_at: string | null;
      status: SessionStatus;
      duration_seconds: number | null;
    }>(
      `SELECT id, template_id, day_number, focus, started_at, completed_at, status, duration_seconds
       FROM workout_sessions WHERE user_id = ? ORDER BY started_at DESC LIMIT ?`,
      [userId, limit]
    );
    return rows.map((r) => ({
      id: r.id,
      templateId: r.template_id,
      dayNumber: r.day_number,
      focus: r.focus,
      startedAt: r.started_at,
      completedAt: r.completed_at,
      status: r.status,
      durationSeconds: r.duration_seconds,
    }));
  },
};
