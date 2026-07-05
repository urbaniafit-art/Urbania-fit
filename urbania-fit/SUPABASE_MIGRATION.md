# Migración a Supabase — guía de referencia

Documento de referencia para cuando se decida mover el backend de SQLite local
a Supabase (Postgres + Auth). **No es un plan de trabajo activo**: nada de lo
descrito acá está implementado. Su propósito es que quien haga la migración
no tenga que releer todo el código para entender qué reimplementar y por qué
el esquema tiene la forma que tiene.

## Por qué la migración es (en teoría) barata

Regla dura del proyecto desde el día 0: **las pantallas nunca importan
SQLite ni el engine directamente**. Todo pasa por las interfaces de
`src/data/repositories/interfaces.ts` y el motor de entrenamiento
(`src/engine/`) es 100% puro (POJOs in/out, cero I/O). Migrar significa:

1. Escribir `src/data/repositories/supabase/*.ts` implementando las mismas
   interfaces que ya implementa `src/data/repositories/sqlite/*.ts`.
2. Cambiar `src/data/repositories/index.ts` (`getRepos()`) para devolver las
   implementaciones nuevas.
3. Escribir `src/auth/supabaseAuth.ts` implementando `IAuthService`
   (`src/auth/authService.ts`) y cambiar `src/auth/index.ts`.
4. Nada en `app/`, `src/engine/`, `src/stores/` ni `src/components/` debería
   necesitar cambios — si hace falta tocar una pantalla, es señal de que la
   regla se rompió en algún punto y vale la pena revisar antes de continuar.

## Mapeo de tablas SQLite → Postgres

Todas las tablas están en `src/data/db/schema.sql.ts` (`MIGRATIONS`, versión
2 al momento de escribir esto). El mapeo es prácticamente 1:1; las columnas
`snake_case` ya están pensadas para Postgres. Diferencias a resolver:

| Tema | SQLite (actual) | Postgres/Supabase (a decidir) |
|---|---|---|
| PKs de catálogo | `TEXT` (slugs legibles, ej. `sentadilla_barra`) | Mantener como `TEXT PRIMARY KEY` — son slugs estables del entrenador, no hace falta UUID |
| PKs de usuario/sesión | `TEXT` (`generateId()` = `expo-crypto` `randomUUID`) | Usar `uuid` nativo de Postgres (`gen_random_uuid()`) o mantener el mismo string generado client-side |
| Arrays serializados (`days_options`, `synergist_muscle_ids`, `equivalent_equipment_ids`, `completed_days_this_week`) | `TEXT` con `JSON.stringify` | Columnas `jsonb` o `text[]` nativas — el repo ya centraliza el parseo, un solo lugar para cambiar por tabla |
| Booleans | `INTEGER` 0/1 | `boolean` nativo |
| `users`/auth | Tabla propia + hash SHA-256 mock (`src/auth/localAuth.ts`) | Reemplazar por **Supabase Auth** (`auth.users`); `user_profiles` pasa a referenciar `auth.users(id)` en vez de la tabla `users` local; se elimina `password_hash` (Supabase lo maneja) |
| RLS | No existe (todo es local, un solo usuario por dispositivo) | Necesario definir políticas por `user_id = auth.uid()` en cada tabla de usuario (`user_profiles`, `user_equipment`, `user_cycle_state`, `user_slot_favorites`, `user_variant_selections`, `level_suggestion_events`, `workout_sessions`, `session_exercises`, `session_sets`, `content_favorites`, `custom_routines`, `custom_routine_items`, `app_notifications`, `notification_prefs`) |
| Catálogo (`training_types` … `slot_substitutions`) | Seed embebido, recargado por versión (`seedLoader.ts`) | Pasa a ser contenido real de servidor: tabla managed por el entrenador (panel admin) en vez de JSON embebido en el bundle de la app |
| Contenido demo (`articles`, `workout_videos`, `meals`, `community_posts/comments`, `challenges`) | Seed embebido (`demoContent.json`), `is_demo=1` | Igual que el catálogo: pasa a ser contenido real gestionado en el backend |

### Tablas de catálogo (solo lectura, hoy embebidas)
`training_types`, `equipment_types`, `muscle_groups`, `movement_patterns`,
`exercises`, `periodization`, `routine_templates`, `routine_warmup_steps`,
`routine_days`, `routine_blocks`, `routine_slots`, `slot_substitutions`.
→ Repo a reimplementar: `ICatalogRepo` (`catalogRepo.ts`).

### Tablas de usuario
`users`, `user_profiles`, `user_equipment`, `user_cycle_state`,
`user_slot_favorites`, `user_variant_selections`, `level_suggestion_events`.
→ Repos a reimplementar: `IUserRepo` (`userRepo.ts`), `ICycleRepo`
(`cycleRepo.ts`). `level_suggestion_events` existe en el schema pero **no
tiene repo implementado todavía** (simplificación consciente de Fase 4, ver
sección de Core loop en `CLAUDE.md`) — si se implementa el dedupe antes de
migrar, sumar `ILevelSuggestionEventsRepo` acá.

### Sesiones y logs
`workout_sessions` (incluye `plan_snapshot` JSON — en Postgres, `jsonb`),
`session_exercises`, `session_sets`.
→ Repo a reimplementar: `ISessionRepo` (`sessionRepo.ts`). Ojo con
`recordSet`: la firma es `(sessionId, itemOrder, setNumber, …)`, no expone
ids internos de fila — mantenerla igual en la versión Supabase.

### Contenido y favoritos
`articles`, `workout_videos`, `meals`, `community_posts`,
`community_comments`, `challenges`, `content_favorites`.
→ Repos a reimplementar: `IContentRepo` (`contentRepo.ts`), `IFavoritesRepo`
(`favoritesRepo.ts`).

### Rutinas propias
`custom_routines`, `custom_routine_items`.
→ Repo a reimplementar: `ICustomRoutineRepo` (`customRoutineRepo.ts`).

### Notificaciones
`app_notifications` (centro de notificaciones in-app), `notification_prefs`
(preferencia de recordatorio diario — hora/minuto, on/off).
→ Repo a reimplementar: `INotificationsRepo` (`notificationsRepo.ts`). El
scheduling del recordatorio local (`src/features/notifications/reminders.ts`,
`expo-notifications`) no cambia — sigue siendo local al dispositivo aunque
la preferencia se guarde en Supabase; si se agrega push remoto server-side
más adelante, es una pieza nueva, no un reemplazo de esto.

### `app_meta`
Solo se usa para versionado de seed (`seed_version`, `demo_content_version`)
— **no migra**: en Supabase el catálogo/contenido demo dejan de ser seed
embebido versionado y pasan a ser datos reales de servidor, así que esta
tabla deja de tener sentido.

## Auth

`src/auth/authService.ts` (`IAuthService`) ya está diseñado para el swap:
`register`/`login`/`logout`/`getCurrentUserId`/`changePassword`/
`resetPasswordByEmail`. La versión Supabase envuelve
`supabase.auth.signUp`/`signInWithPassword`/`signOut`/`getSession`/
`updateUser`/`resetPasswordForEmail`. Diferencia importante:
`resetPasswordByEmail` hoy es mock (fija la contraseña directo, sin
verificación real) — la versión real de Supabase sí manda email de
recuperación, así que el flujo de UI (`(auth)/forgot-password.tsx` →
`(auth)/set-password.tsx`) probablemente necesite ajustarse a un flujo de
deep link en vez de "escriba la nueva contraseña ahora mismo".

## Qué NO cambia

- `src/engine/*` — cero I/O, no sabe que existe SQLite ni Supabase.
- `src/stores/*` (zustand) — ya solo llaman a `getRepos()`/`localAuthService`
  vía las interfaces.
- `src/theme/*`, `src/components/*`, `src/i18n/es.ts` — no tocan datos.
- Todas las pantallas bajo `app/` — regla dura del proyecto.

## Orden sugerido de migración (cuando se decida hacerla)

1. Supabase Auth primero (`supabaseAuth.ts`), porque todo lo demás depende
   de tener un `userId` real.
2. Catálogo (`catalogRepo`) — es solo lectura, bajo riesgo.
3. Perfil/equipamiento/ciclo (`userRepo`, `cycleRepo`) — agregar RLS acá
   antes de seguir.
4. Sesiones (`sessionRepo`) — el repo con más columnas, probar a fondo el
   snapshot JSON.
5. Contenido/favoritos/rutinas propias/notificaciones — bajo riesgo, se
   pueden migrar en paralelo entre sí.
6. Recién al final, migrar el seed embebido a tablas reales gestionadas por
   el entrenador (probablemente vía un panel admin fuera del alcance de la
   app móvil).
