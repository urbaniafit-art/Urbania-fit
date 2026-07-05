import type { User } from '@supabase/supabase-js';

import { getDb } from '@/data/db/client';

/**
 * Los datos de la app viven en SQLite local con FK a users(id). Con Supabase
 * Auth el id viene del backend, así que en cada auth exitosa garantizamos que
 * exista la fila local espejo. password_hash queda '' (la contraseña ya no se
 * guarda en el dispositivo).
 */
export async function ensureLocalUser(user: User): Promise<void> {
  const db = await getDb();
  const name =
    (user.user_metadata?.name as string | undefined) ??
    (user.user_metadata?.full_name as string | undefined) ??
    '';
  await db.runAsync(
    `INSERT OR IGNORE INTO users (id, email, password_hash, name, created_at) VALUES (?, ?, '', ?, ?)`,
    [user.id, user.email ?? '', name, user.created_at ?? new Date().toISOString()]
  );
}
