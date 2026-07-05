import { getDb } from '@/data/db/client';
import type { IFavoritesRepo } from '@/data/repositories/interfaces';

export const sqliteFavoritesRepo: IFavoritesRepo = {
  async isFavorite(userId, contentType, contentId): Promise<boolean> {
    const db = await getDb();
    const row = await db.getFirstAsync(
      'SELECT 1 FROM content_favorites WHERE user_id = ? AND content_type = ? AND content_id = ?',
      [userId, contentType, contentId]
    );
    return row !== null;
  },

  async toggleFavorite(userId, contentType, contentId): Promise<boolean> {
    const db = await getDb();
    const existing = await db.getFirstAsync(
      'SELECT 1 FROM content_favorites WHERE user_id = ? AND content_type = ? AND content_id = ?',
      [userId, contentType, contentId]
    );
    if (existing) {
      await db.runAsync('DELETE FROM content_favorites WHERE user_id = ? AND content_type = ? AND content_id = ?', [
        userId,
        contentType,
        contentId,
      ]);
      return false;
    }
    await db.runAsync(
      'INSERT INTO content_favorites (user_id, content_type, content_id, created_at) VALUES (?, ?, ?, ?)',
      [userId, contentType, contentId, new Date().toISOString()]
    );
    return true;
  },

  async listFavorites(userId, contentType): Promise<string[]> {
    const db = await getDb();
    const rows = await db.getAllAsync<{ content_id: string }>(
      'SELECT content_id FROM content_favorites WHERE user_id = ? AND content_type = ? ORDER BY created_at DESC',
      [userId, contentType]
    );
    return rows.map((r) => r.content_id);
  },
};
