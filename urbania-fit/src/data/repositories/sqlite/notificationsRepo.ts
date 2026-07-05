import { getDb } from '@/data/db/client';
import { generateId } from '@/data/db/id';
import type { AppNotification, INotificationsRepo, NotificationPrefs } from '@/data/repositories/interfaces';

interface NotificationRow {
  id: string;
  user_id: string;
  type: string;
  title: string;
  body: string;
  created_at: string;
  read: number;
}

interface PrefsRow {
  reminder_enabled: number;
  reminder_hour: number;
  reminder_minute: number;
}

function mapNotification(r: NotificationRow): AppNotification {
  return {
    id: r.id,
    userId: r.user_id,
    type: r.type,
    title: r.title,
    body: r.body,
    createdAt: r.created_at,
    read: r.read === 1,
  };
}

export const sqliteNotificationsRepo: INotificationsRepo = {
  async list(userId): Promise<AppNotification[]> {
    const db = await getDb();
    const rows = await db.getAllAsync<NotificationRow>(
      'SELECT * FROM app_notifications WHERE user_id = ? ORDER BY created_at DESC',
      [userId]
    );
    return rows.map(mapNotification);
  },

  async markRead(id): Promise<void> {
    const db = await getDb();
    await db.runAsync('UPDATE app_notifications SET read = 1 WHERE id = ?', [id]);
  },

  async markAllRead(userId): Promise<void> {
    const db = await getDb();
    await db.runAsync('UPDATE app_notifications SET read = 1 WHERE user_id = ?', [userId]);
  },

  async unreadCount(userId): Promise<number> {
    const db = await getDb();
    const row = await db.getFirstAsync<{ count: number }>(
      'SELECT COUNT(*) as count FROM app_notifications WHERE user_id = ? AND read = 0',
      [userId]
    );
    return row?.count ?? 0;
  },

  async create(input): Promise<string> {
    const db = await getDb();
    const id = generateId();
    await db.runAsync(
      'INSERT INTO app_notifications (id, user_id, type, title, body, created_at, read) VALUES (?, ?, ?, ?, ?, ?, 0)',
      [id, input.userId, input.type, input.title, input.body, new Date().toISOString()]
    );
    return id;
  },

  async getReminderPrefs(userId): Promise<NotificationPrefs> {
    const db = await getDb();
    const row = await db.getFirstAsync<PrefsRow>('SELECT * FROM notification_prefs WHERE user_id = ?', [userId]);
    if (!row) return { reminderEnabled: false, reminderHour: 18, reminderMinute: 0 };
    return { reminderEnabled: row.reminder_enabled === 1, reminderHour: row.reminder_hour, reminderMinute: row.reminder_minute };
  },

  async setReminderPrefs(userId, prefs): Promise<void> {
    const db = await getDb();
    await db.runAsync(
      `INSERT INTO notification_prefs (user_id, reminder_enabled, reminder_hour, reminder_minute, updated_at)
       VALUES (?, ?, ?, ?, ?)
       ON CONFLICT(user_id) DO UPDATE SET
         reminder_enabled = excluded.reminder_enabled,
         reminder_hour = excluded.reminder_hour,
         reminder_minute = excluded.reminder_minute,
         updated_at = excluded.updated_at`,
      [userId, prefs.reminderEnabled ? 1 : 0, prefs.reminderHour, prefs.reminderMinute, new Date().toISOString()]
    );
  },
};
