import { getDb } from '@/data/db/client';
import { generateId } from '@/data/db/id';
import type { IUserRepo, UserProfile, UserRecord } from '@/data/repositories/interfaces';

interface UserRow {
  id: string;
  email: string;
  name: string;
  created_at: string;
}

interface ProfileRow {
  user_id: string;
  gender: 'femenino' | 'masculino' | null;
  age: number | null;
  weight_kg: number | null;
  height_cm: number | null;
  goal: string | null;
  activity_level: string | null;
  training_type_id: string | null;
  days_per_week: number | null;
  level: number | null;
  injuries_notes: string;
  disclaimer_accepted_at: string | null;
  avatar_key: string | null;
  setup_completed_at: string | null;
  updated_at: string;
}

function mapProfile(row: ProfileRow): UserProfile {
  return {
    userId: row.user_id,
    gender: row.gender,
    age: row.age,
    weightKg: row.weight_kg,
    heightCm: row.height_cm,
    goal: row.goal,
    activityLevel: row.activity_level,
    trainingTypeId: row.training_type_id,
    daysPerWeek: row.days_per_week,
    level: row.level,
    injuriesNotes: row.injuries_notes,
    disclaimerAcceptedAt: row.disclaimer_accepted_at,
    avatarKey: row.avatar_key,
    setupCompletedAt: row.setup_completed_at,
    updatedAt: row.updated_at,
  };
}

export const sqliteUserRepo: IUserRepo = {
  async createUser({ email, passwordHash, name }): Promise<UserRecord> {
    const db = await getDb();
    const id = generateId();
    const createdAt = new Date().toISOString();
    await db.runAsync(
      `INSERT INTO users (id, email, password_hash, name, created_at) VALUES (?, ?, ?, ?, ?)`,
      [id, email, passwordHash, name, createdAt]
    );
    return { id, email, name, createdAt };
  },

  async getUserByEmail(email: string): Promise<UserRecord | null> {
    const db = await getDb();
    const row = await db.getFirstAsync<UserRow>('SELECT id, email, name, created_at FROM users WHERE email = ?', [
      email,
    ]);
    return row ? { id: row.id, email: row.email, name: row.name, createdAt: row.created_at } : null;
  },

  async getUserById(id: string): Promise<UserRecord | null> {
    const db = await getDb();
    const row = await db.getFirstAsync<UserRow>('SELECT id, email, name, created_at FROM users WHERE id = ?', [id]);
    return row ? { id: row.id, email: row.email, name: row.name, createdAt: row.created_at } : null;
  },

  async updateName(userId: string, name: string): Promise<void> {
    const db = await getDb();
    await db.runAsync('UPDATE users SET name = ? WHERE id = ?', [name, userId]);
  },

  async getPasswordHash(userId: string): Promise<string | null> {
    const db = await getDb();
    const row = await db.getFirstAsync<{ password_hash: string }>('SELECT password_hash FROM users WHERE id = ?', [
      userId,
    ]);
    return row?.password_hash ?? null;
  },

  async updatePasswordHash(userId: string, passwordHash: string): Promise<void> {
    const db = await getDb();
    await db.runAsync('UPDATE users SET password_hash = ? WHERE id = ?', [passwordHash, userId]);
  },

  async getProfile(userId: string): Promise<UserProfile | null> {
    const db = await getDb();
    const row = await db.getFirstAsync<ProfileRow>('SELECT * FROM user_profiles WHERE user_id = ?', [userId]);
    return row ? mapProfile(row) : null;
  },

  async upsertProfile(profile: UserProfile): Promise<void> {
    const db = await getDb();
    await db.runAsync(
      `INSERT INTO user_profiles (
         user_id, gender, age, weight_kg, height_cm, goal, activity_level,
         training_type_id, days_per_week, level, injuries_notes,
         disclaimer_accepted_at, avatar_key, setup_completed_at, updated_at
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(user_id) DO UPDATE SET
         gender = excluded.gender,
         age = excluded.age,
         weight_kg = excluded.weight_kg,
         height_cm = excluded.height_cm,
         goal = excluded.goal,
         activity_level = excluded.activity_level,
         training_type_id = excluded.training_type_id,
         days_per_week = excluded.days_per_week,
         level = excluded.level,
         injuries_notes = excluded.injuries_notes,
         disclaimer_accepted_at = excluded.disclaimer_accepted_at,
         avatar_key = excluded.avatar_key,
         setup_completed_at = excluded.setup_completed_at,
         updated_at = excluded.updated_at`,
      [
        profile.userId,
        profile.gender,
        profile.age,
        profile.weightKg,
        profile.heightCm,
        profile.goal,
        profile.activityLevel,
        profile.trainingTypeId,
        profile.daysPerWeek,
        profile.level,
        profile.injuriesNotes,
        profile.disclaimerAcceptedAt,
        profile.avatarKey,
        profile.setupCompletedAt,
        profile.updatedAt,
      ]
    );
  },

  async setEquipment(userId: string, equipmentTypeIds: string[]): Promise<void> {
    const db = await getDb();
    await db.withTransactionAsync(async () => {
      await db.runAsync('DELETE FROM user_equipment WHERE user_id = ?', [userId]);
      for (const equipmentTypeId of equipmentTypeIds) {
        await db.runAsync('INSERT INTO user_equipment (user_id, equipment_type_id) VALUES (?, ?)', [
          userId,
          equipmentTypeId,
        ]);
      }
    });
  },

  async getEquipment(userId: string): Promise<string[]> {
    const db = await getDb();
    const rows = await db.getAllAsync<{ equipment_type_id: string }>(
      'SELECT equipment_type_id FROM user_equipment WHERE user_id = ?',
      [userId]
    );
    return rows.map((r) => r.equipment_type_id);
  },
};
