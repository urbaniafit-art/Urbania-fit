import { MIGRATIONS } from '../schema.sql';
import { createTestDb, type TestSqliteDb } from './testDb';

async function runMigrations(db: TestSqliteDb): Promise<void> {
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  let currentVersion = row?.user_version ?? 0;

  const pending = MIGRATIONS.filter((m) => m.version > currentVersion).sort((a, b) => a.version - b.version);

  for (const migration of pending) {
    await db.withTransactionAsync(async () => {
      await db.execAsync(migration.sql);
      await db.execAsync(`PRAGMA user_version = ${migration.version}`);
    });
    currentVersion = migration.version;
  }
}

describe('client migrations (in-memory, better-sqlite3)', () => {
  let db: TestSqliteDb;

  afterEach(() => {
    db?.close();
  });

  it('runs all migrations in order and creates the expected tables', async () => {
    db = createTestDb();
    await runMigrations(db);

    const tables = await db.getAllAsync<{ name: string }>(
      "SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name"
    );
    const names = tables.map((t) => t.name);

    expect(names).toEqual(
      expect.arrayContaining([
        'users',
        'user_profiles',
        'user_cycle_state',
        'level_suggestion_events',
        'workout_sessions',
        'session_exercises',
        'session_sets',
        'notification_prefs',
        'exercises',
        'routine_templates',
      ])
    );
  });

  it('is idempotent: reopening and re-running migrations does not error', async () => {
    db = createTestDb();
    await runMigrations(db);
    await runMigrations(db);

    const row = await db.getFirstAsync<{ id: string }>('SELECT id FROM users LIMIT 1');
    expect(row).toBeNull();
  });
});
