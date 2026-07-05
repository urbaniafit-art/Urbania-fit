import { getDb } from '@/data/db/client';
import { generateId } from '@/data/db/id';
import type { CustomRoutine, ICustomRoutineRepo } from '@/data/repositories/interfaces';

interface RoutineRow {
  id: string;
  user_id: string;
  name: string;
  created_at: string;
}

interface ItemRow {
  id: string;
  routine_id: string;
  item_order: number;
  exercise_id: string;
  sets: number;
  reps: string;
}

export const sqliteCustomRoutineRepo: ICustomRoutineRepo = {
  async list(userId: string): Promise<CustomRoutine[]> {
    const db = await getDb();
    const routines = await db.getAllAsync<RoutineRow>(
      'SELECT * FROM custom_routines WHERE user_id = ? ORDER BY created_at DESC',
      [userId]
    );

    const result: CustomRoutine[] = [];
    for (const r of routines) {
      const items = await db.getAllAsync<ItemRow>(
        'SELECT * FROM custom_routine_items WHERE routine_id = ? ORDER BY item_order',
        [r.id]
      );
      result.push({
        id: r.id,
        userId: r.user_id,
        name: r.name,
        createdAt: r.created_at,
        items: items.map((i) => ({ id: i.id, exerciseId: i.exercise_id, order: i.item_order, sets: i.sets, reps: i.reps })),
      });
    }
    return result;
  },

  async create(userId, name, items): Promise<string> {
    const db = await getDb();
    const routineId = generateId();
    await db.withTransactionAsync(async () => {
      await db.runAsync('INSERT INTO custom_routines (id, user_id, name, created_at) VALUES (?, ?, ?, ?)', [
        routineId,
        userId,
        name,
        new Date().toISOString(),
      ]);
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        await db.runAsync(
          'INSERT INTO custom_routine_items (id, routine_id, item_order, exercise_id, sets, reps) VALUES (?, ?, ?, ?, ?, ?)',
          [generateId(), routineId, i, item.exerciseId, item.sets, item.reps]
        );
      }
    });
    return routineId;
  },

  async remove(routineId: string): Promise<void> {
    const db = await getDb();
    await db.withTransactionAsync(async () => {
      await db.runAsync('DELETE FROM custom_routine_items WHERE routine_id = ?', [routineId]);
      await db.runAsync('DELETE FROM custom_routines WHERE id = ?', [routineId]);
    });
  },
};
