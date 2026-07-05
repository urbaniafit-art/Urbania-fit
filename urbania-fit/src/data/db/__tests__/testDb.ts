import Database from 'better-sqlite3';

/**
 * Subset async de expo-sqlite (getFirstAsync/getAllAsync/runAsync/execAsync/
 * withTransactionAsync) respaldado por better-sqlite3 en memoria, para poder
 * probar SQL de migraciones y queries de repos bajo Jest sin el binding
 * nativo de expo-sqlite (que no resuelve en este entorno, ver CLAUDE.md Fase 7).
 */
export interface TestSqliteDb {
  getFirstAsync<T>(sql: string, params?: unknown[]): Promise<T | null>;
  getAllAsync<T>(sql: string, params?: unknown[]): Promise<T[]>;
  runAsync(sql: string, params?: unknown[]): Promise<void>;
  execAsync(sql: string): Promise<void>;
  withTransactionAsync(fn: () => Promise<void>): Promise<void>;
  close(): void;
}

export function createTestDb(): TestSqliteDb {
  const raw = new Database(':memory:');
  raw.pragma('foreign_keys = ON');

  return {
    async getFirstAsync<T>(sql: string, params: unknown[] = []): Promise<T | null> {
      const row = raw.prepare(sql).get(...params) as T | undefined;
      return row ?? null;
    },
    async getAllAsync<T>(sql: string, params: unknown[] = []): Promise<T[]> {
      return raw.prepare(sql).all(...params) as T[];
    },
    async runAsync(sql: string, params: unknown[] = []): Promise<void> {
      raw.prepare(sql).run(...params);
    },
    async execAsync(sql: string): Promise<void> {
      raw.exec(sql);
    },
    async withTransactionAsync(fn: () => Promise<void>): Promise<void> {
      await fn();
    },
    close(): void {
      raw.close();
    },
  };
}
