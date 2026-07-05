import type { Exercise, SessionPlan } from '@/engine/types';

import { createTestDb, type TestSqliteDb } from '../../db/__tests__/testDb';
import { MIGRATIONS } from '../../db/schema.sql';

let mockDb: TestSqliteDb;

jest.mock('@/data/db/client', () => ({
  getDb: async () => mockDb,
}));

let mockIdCounter = 0;
jest.mock('@/data/db/id', () => ({
  generateId: () => `test_id_${++mockIdCounter}`,
}));

/* eslint-disable @typescript-eslint/no-var-requires */
const { sqliteSessionRepo } = require('../sqlite/sessionRepo');
const { sqliteNotificationsRepo } = require('../sqlite/notificationsRepo');
const { sqliteCycleRepo } = require('../sqlite/cycleRepo');
/* eslint-enable @typescript-eslint/no-var-requires */

const USER_ID = 'user_1';

const fixtureExercise = { id: 'ex_1' } as unknown as Exercise;

function fixturePlan(): SessionPlan {
  return {
    templateId: 'tmpl_1',
    dayNumber: 1,
    weekInCycle: 1,
    focus: 'Tren superior',
    warmup: [],
    mode: 'standard',
    items: [
      {
        slotId: 'slot_1',
        order: 1,
        exercise: fixtureExercise,
        role: 'principal',
        wasSubstituted: false,
        substitutedFromId: null,
        skipped: false,
        restSeconds: '90',
        pairedWithNext: false,
        sets: [
          { setNumber: 1, kind: 'normal', targetReps: '8-10' },
          { setNumber: 2, kind: 'normal', targetReps: '8-10' },
        ],
      },
    ],
  };
}

beforeEach(async () => {
  mockDb = createTestDb();
  await mockDb.execAsync('PRAGMA foreign_keys = OFF');
  for (const migration of MIGRATIONS) {
    await mockDb.execAsync(migration.sql);
  }
  await mockDb.runAsync('INSERT INTO users (id, email, password_hash, created_at) VALUES (?, ?, ?, ?)', [
    USER_ID,
    'test@example.com',
    'hash',
    new Date().toISOString(),
  ]);
});

afterEach(() => {
  mockDb.close();
});

describe('sqliteSessionRepo', () => {
  it('creates a session and round-trips the plan_snapshot', async () => {
    const plan = fixturePlan();
    const sessionId = await sqliteSessionRepo.createSession({ userId: USER_ID, plan });

    const inProgress = await sqliteSessionRepo.getInProgressSession(USER_ID);
    expect(inProgress?.id).toBe(sessionId);
    expect(inProgress?.plan).toEqual(plan);
  });

  it('updates the plan_snapshot after a substitution/skip', async () => {
    const plan = fixturePlan();
    const sessionId = await sqliteSessionRepo.createSession({ userId: USER_ID, plan });

    const updatedPlan = { ...plan, focus: 'Tren superior (sustituido)' };
    await sqliteSessionRepo.updateSessionPlanSnapshot(sessionId, updatedPlan);

    const inProgress = await sqliteSessionRepo.getInProgressSession(USER_ID);
    expect(inProgress?.plan.focus).toBe('Tren superior (sustituido)');
  });

  it('records a set by (sessionId, itemOrder, setNumber)', async () => {
    const plan = fixturePlan();
    const sessionId = await sqliteSessionRepo.createSession({ userId: USER_ID, plan });

    await sqliteSessionRepo.recordSet({
      sessionId,
      itemOrder: 1,
      setNumber: 1,
      repsDone: 9,
      weightKg: 40,
      restTakenSeconds: 85,
    });

    const row = await mockDb.getFirstAsync<{ reps_done: number; weight_kg: number }>(
      `SELECT reps_done, weight_kg FROM session_sets
       WHERE set_number = 1 AND session_exercise_id = (
         SELECT id FROM session_exercises WHERE session_id = ? AND item_order = 1
       )`,
      [sessionId]
    );
    expect(row).toEqual({ reps_done: 9, weight_kg: 40 });
  });
});

describe('sqliteNotificationsRepo', () => {
  it('returns defaults when no prefs row exists yet', async () => {
    const prefs = await sqliteNotificationsRepo.getReminderPrefs(USER_ID);
    expect(prefs).toEqual({ reminderEnabled: false, reminderHour: 18, reminderMinute: 0 });
  });

  it('round-trips reminder prefs', async () => {
    await sqliteNotificationsRepo.setReminderPrefs(USER_ID, {
      reminderEnabled: true,
      reminderHour: 7,
      reminderMinute: 30,
    });

    const prefs = await sqliteNotificationsRepo.getReminderPrefs(USER_ID);
    expect(prefs).toEqual({ reminderEnabled: true, reminderHour: 7, reminderMinute: 30 });
  });
});

describe('sqliteCycleRepo level suggestion dedupe', () => {
  it('has not been shown before recording it', async () => {
    expect(await sqliteCycleRepo.hasLevelSuggestionBeenShown(USER_ID, 'felt_easy')).toBe(false);
  });

  it('is shown after recording, and clears on clearLevelSuggestions', async () => {
    await sqliteCycleRepo.recordLevelSuggestion(USER_ID, 'felt_easy', new Date().toISOString());
    expect(await sqliteCycleRepo.hasLevelSuggestionBeenShown(USER_ID, 'felt_easy')).toBe(true);
    expect(await sqliteCycleRepo.hasLevelSuggestionBeenShown(USER_ID, 'three_months')).toBe(false);

    await sqliteCycleRepo.clearLevelSuggestions(USER_ID);
    expect(await sqliteCycleRepo.hasLevelSuggestionBeenShown(USER_ID, 'felt_easy')).toBe(false);
  });
});
