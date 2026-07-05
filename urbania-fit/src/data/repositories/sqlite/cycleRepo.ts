import { getDb } from '@/data/db/client';
import type { ICycleRepo } from '@/data/repositories/interfaces';
import type { CycleState } from '@/engine/types';

interface CycleStateRow {
  user_id: string;
  routine_template_id: string;
  cycle_start_date: string;
  current_week: number | null;
  week_start_date: string;
  last_workout_date: string | null;
  level_started_at: string;
  completed_days_this_week: string;
}

function mapCycleState(row: CycleStateRow): CycleState {
  return {
    userId: row.user_id,
    routineTemplateId: row.routine_template_id,
    cycleStartDate: row.cycle_start_date,
    currentWeek: (row.current_week as 1 | 2 | 3 | 4 | null) ?? null,
    weekStartDate: row.week_start_date,
    lastWorkoutDate: row.last_workout_date,
    levelStartedAt: row.level_started_at,
    completedDaysThisWeek: JSON.parse(row.completed_days_this_week) as number[],
  };
}

export const sqliteCycleRepo: ICycleRepo = {
  async getCycleState(userId: string): Promise<CycleState | null> {
    const db = await getDb();
    const row = await db.getFirstAsync<CycleStateRow>('SELECT * FROM user_cycle_state WHERE user_id = ?', [userId]);
    return row ? mapCycleState(row) : null;
  },

  async saveCycleState(state: CycleState): Promise<void> {
    const db = await getDb();
    await db.runAsync(
      `INSERT INTO user_cycle_state (
         user_id, routine_template_id, cycle_start_date, current_week,
         week_start_date, last_workout_date, level_started_at, completed_days_this_week
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(user_id) DO UPDATE SET
         routine_template_id = excluded.routine_template_id,
         cycle_start_date = excluded.cycle_start_date,
         current_week = excluded.current_week,
         week_start_date = excluded.week_start_date,
         last_workout_date = excluded.last_workout_date,
         level_started_at = excluded.level_started_at,
         completed_days_this_week = excluded.completed_days_this_week`,
      [
        state.userId,
        state.routineTemplateId,
        state.cycleStartDate,
        state.currentWeek,
        state.weekStartDate,
        state.lastWorkoutDate,
        state.levelStartedAt,
        JSON.stringify(state.completedDaysThisWeek),
      ]
    );
  },

  async getSlotFavorite(userId: string, slotId: string): Promise<string | null> {
    const db = await getDb();
    const row = await db.getFirstAsync<{ exercise_id: string }>(
      'SELECT exercise_id FROM user_slot_favorites WHERE user_id = ? AND slot_id = ?',
      [userId, slotId]
    );
    return row?.exercise_id ?? null;
  },

  async setSlotFavorite(userId: string, slotId: string, exerciseId: string): Promise<void> {
    const db = await getDb();
    await db.runAsync(
      `INSERT INTO user_slot_favorites (user_id, slot_id, exercise_id) VALUES (?, ?, ?)
       ON CONFLICT(user_id, slot_id) DO UPDATE SET exercise_id = excluded.exercise_id`,
      [userId, slotId, exerciseId]
    );
  },

  async getVariantSelection(userId: string, progressionGroupId: string): Promise<string | null> {
    const db = await getDb();
    const row = await db.getFirstAsync<{ exercise_id: string }>(
      'SELECT exercise_id FROM user_variant_selections WHERE user_id = ? AND progression_group_id = ?',
      [userId, progressionGroupId]
    );
    return row?.exercise_id ?? null;
  },

  async setVariantSelection(userId: string, progressionGroupId: string, exerciseId: string): Promise<void> {
    const db = await getDb();
    await db.runAsync(
      `INSERT INTO user_variant_selections (user_id, progression_group_id, exercise_id) VALUES (?, ?, ?)
       ON CONFLICT(user_id, progression_group_id) DO UPDATE SET exercise_id = excluded.exercise_id`,
      [userId, progressionGroupId, exerciseId]
    );
  },

  async hasLevelSuggestionBeenShown(userId: string, triggerKind: 'felt_easy' | 'three_months'): Promise<boolean> {
    const db = await getDb();
    const row = await db.getFirstAsync<{ id: number }>(
      'SELECT id FROM level_suggestion_events WHERE user_id = ? AND trigger_kind = ?',
      [userId, triggerKind]
    );
    return row != null;
  },

  async recordLevelSuggestion(
    userId: string,
    triggerKind: 'felt_easy' | 'three_months',
    suggestedAt: string
  ): Promise<void> {
    const db = await getDb();
    await db.runAsync(
      'INSERT INTO level_suggestion_events (user_id, trigger_kind, suggested_at) VALUES (?, ?, ?)',
      [userId, triggerKind, suggestedAt]
    );
  },

  async clearLevelSuggestions(userId: string): Promise<void> {
    const db = await getDb();
    await db.runAsync('DELETE FROM level_suggestion_events WHERE user_id = ?', [userId]);
  },
};
