import type { Repositories } from './interfaces';
import { sqliteCatalogRepo } from './sqlite/catalogRepo';
import { sqliteContentRepo } from './sqlite/contentRepo';
import { sqliteCustomRoutineRepo } from './sqlite/customRoutineRepo';
import { sqliteCycleRepo } from './sqlite/cycleRepo';
import { sqliteFavoritesRepo } from './sqlite/favoritesRepo';
import { sqliteNotificationsRepo } from './sqlite/notificationsRepo';
import { sqliteSessionRepo } from './sqlite/sessionRepo';
import { sqliteUserRepo } from './sqlite/userRepo';

/**
 * Único punto donde se decide la implementación concreta. El resto de la app
 * (hooks, stores, pantallas) solo conoce `Repositories` (interfaces.ts).
 * Migrar a Supabase = escribir `src/data/repositories/supabase/*` y cambiar
 * este archivo; nada más se toca.
 */
export function getRepos(): Repositories {
  return {
    catalog: sqliteCatalogRepo,
    user: sqliteUserRepo,
    cycle: sqliteCycleRepo,
    session: sqliteSessionRepo,
    favorites: sqliteFavoritesRepo,
    content: sqliteContentRepo,
    customRoutines: sqliteCustomRoutineRepo,
    notifications: sqliteNotificationsRepo,
  };
}
