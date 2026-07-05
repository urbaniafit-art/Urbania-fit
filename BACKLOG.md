# BACKLOG — pendientes de código (loop agentico)

Backlog para trabajar vía `/loop`. Una tarea por iteración, en orden. Ver sección **Protocolo** al final.

Contexto general del proyecto: leer `CLAUDE.md` (raíz). Reglas duras que NUNCA se rompen:
- No tocar migraciones `v1`/`v2` de `urbania-fit/src/data/db/schema.sql.ts` (solo agregar versiones nuevas al array `MIGRATIONS`).
- No tocar `.env` ni nada de la configuración de Supabase.
- No reabrir las "Decisiones fijadas" de `CLAUDE.md`.
- Pantallas solo hablan con hooks → repositorios/stores (nunca SQLite ni engine directo desde UI).
- Strings de UI siempre en `urbania-fit/src/i18n/es.ts`, español, tono "usted" en fichas de ejercicio.

## Tareas

- [x] **1. Dedupe de sugerencia de nivel (`level_suggestion_events`)** — tabla ya existía desde v1 (no hizo falta migración v3); implementado en `ICycleRepo`/`sqliteCycleRepo` + cableado en `summary.tsx` (incluye `clearLevelSuggestions` al aceptar subir de nivel).
  - Problema: hoy cada sesión que cumple un trigger (`felt_easy` / `three_months`) vuelve a ofrecer subir de nivel (ver `app/(tabs)/home/workout/summary.tsx`). Hay que registrar que ya se ofreció y no repetir por el mismo trigger mientras el usuario siga en el mismo nivel.
  - Migración `v3` nueva en `urbania-fit/src/data/db/schema.sql.ts`: tabla `level_suggestion_events (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, trigger_type TEXT NOT NULL, level INTEGER NOT NULL, created_at TEXT NOT NULL)`.
  - Extender la interfaz que mejor encaje en `urbania-fit/src/data/repositories/interfaces.ts` (leerla primero; probablemente `ICycleRepo` porque el nivel vive ahí) con `hasLevelSuggestionBeenShown(userId, triggerType, level): Promise<boolean>` y `recordLevelSuggestion(userId, triggerType, level): Promise<void>`, e implementar en el repo sqlite correspondiente.
  - En `summary.tsx`: antes de ofrecer subir de nivel, consultar `hasLevelSuggestionBeenShown`; al mostrar la oferta, llamar `recordLevelSuggestion`. El nivel actual sale del estado de ciclo/perfil que la pantalla ya tiene.
  - Actualizar `urbania-fit/src/data/db/__tests__/schema.test.ts` (lista de tablas esperadas).
  - Actualizar `CLAUDE.md`: quitar la nota de "simplificación consciente" de Fase 4 y la mención en Fase 6/7 de que sigue abierta.
  - Verificar: `npx tsc --noEmit` + `npm test`.

- [x] **2. `urbania-fit/docs/IMAGENES_REQUERIDAS.md`** — generado: 215 ejercicios + 8 articulos + 6 videos + 9 comidas + seccion de avatares/branding, con formato sugerido y pantalla donde se usa cada uno.
  - Documento (sin código) que inventaría TODO el material visual que debe proveer el entrenador, para que lo use como checklist.
  - Secciones: ejercicios (215 — listar id + nombre agrupados por parte del seed, leyendo `urbania-fit/src/data/seed/urbania_fit_seed_parte*.json`), comidas y videos y artículos (de `demoContent.json`), avatares/branding (launch, onboarding).
  - Por sección: formato sugerido (jpg/png/mp4), tamaño/aspect ratio sugerido, y en qué pantalla se muestra.
  - Verificar: solo lectura del documento (sin comandos); confirmar que el conteo de ejercicios listados = 215.

- [x] **3. `imageMap.ts` + carpeta de placeholders** — mapa vacio (`getImageSource`) cableado en exercise/[exerciseId], nutrition (index+[mealId]), videos (index+[videoId], fallback Ionicons intacto), articles (index+[articleId]); con el mapa vacio la app se ve igual que antes.
  - Crear `urbania-fit/src/assets/images/placeholders/` (con `.gitkeep`) y `urbania-fit/src/assets/imageMap.ts`: función `getImageSource(kind: 'exercise'|'meal'|'video'|'article', id: string): ImageSourcePropType | null` sobre un mapa `Record<string, ...>` que hoy arranca vacío (las imágenes reales llegan después).
  - Cablear en: `app/(tabs)/home/workout/exercise/[exerciseId].tsx`, `nutrition/index.tsx` + `[mealId].tsx`, `videos/index.tsx` + `[videoId].tsx`, `articles/index.tsx` + `[articleId].tsx`. Regla: si `getImageSource` devuelve null, se mantiene EXACTAMENTE el fallback actual de Ionicons — con el mapa vacío la app se ve idéntica a hoy.
  - Verificar: `npx tsc --noEmit` + `npm test` + `npx expo export --platform android` (desde `urbania-fit/`).

- [x] **4. Mock in-memory de `expo-sqlite` para Jest** — `better-sqlite3` como devDependency + `src/data/db/__tests__/testDb.ts` (wrapper con el subset async getFirstAsync/getAllAsync/runAsync/execAsync/withTransactionAsync) + `client.test.ts` corre MIGRATIONS v1->v2 completas y verifica tablas + idempotencia. No se toco client.ts ni jest.config.js.
  - Leer primero `urbania-fit/src/data/db/client.ts` para ver el subset exacto del API de expo-sqlite que se usa.
  - Implementar mock en `urbania-fit/src/data/db/__mocks__/` o vía `moduleNameMapper` de `jest.config.js`, respaldado por `better-sqlite3` como devDependency (instalar con `npm install -D better-sqlite3`). Adaptar el API async de expo-sqlite sobre el API sync de better-sqlite3.
  - No activarlo globalmente si rompe los tests existentes: alcanza con que un test nuevo (`client.test.ts`) pueda abrir DB in-memory, correr las migraciones v1→v3 y verificar las tablas.
  - Verificar: `npm test` — los 45+ tests existentes siguen verdes y el test nuevo pasa.

- [x] **5. Tests de repos SQLite usando el mock de la tarea 4** — `sqliteRepos.test.ts`: sessionRepo (createSession/plan_snapshot round-trip/recordSet), notificationsRepo (defaults + round-trip de prefs), cycleRepo (dedupe de sugerencia de nivel de la tarea 1). Via jest.mock de '@/data/db/client' + '@/data/db/id' (expo-crypto no resuelve bajo Jest, ver nota Fase 7).
  - Solo si la tarea 4 quedó `[x]`. Tests nuevos en `urbania-fit/src/data/repositories/__tests__/`:
    - migraciones corren en orden y son idempotentes al reabrir;
    - `sessionRepo`: crear sesión, `recordSet(sessionId, itemOrder, setNumber)`, `plan_snapshot` round-trip (`updateSessionPlanSnapshot` + `getInProgressSession`);
    - `notificationsRepo`: `getReminderPrefs`/`setReminderPrefs` round-trip;
    - repo de la tarea 1: `hasLevelSuggestionBeenShown`/`recordLevelSuggestion`.
  - Verificar: `npm test` completo verde.

- [x] **6. Cierre** — tsc/jest/expo-doctor/expo export verdes, CLAUDE.md actualizado con Fase 9 y fila en el registro de avance.
  - Correr desde `urbania-fit/`: `npx tsc --noEmit`, `npm test`, `npx expo-doctor`, `npx expo export --platform android`.
  - Actualizar `CLAUDE.md` raíz: sección nueva "## Pendientes de código vía loop (Fase 9)" con lo hecho/bloqueado + fila en el Registro de avance.
  - Commit final.

## Protocolo

Reglas de cada iteración del loop:

1. Leer este archivo. Tomar la **primera tarea `[ ]` sin marcar** (respetando dependencias explícitas, p.ej. 5 depende de 4).
2. Leer los archivos involucrados ANTES de editarlos. Implementar la tarea completa.
3. Verificar con los comandos indicados en la tarea (los comandos corren desde `urbania-fit/` salvo que se indique otra cosa). `expo export` solo donde la tarea lo pide — tarda minutos.
4. Si la verificación pasa: marcar la tarea `[x]` acá, y hacer UN commit que incluya el código + este archivo: `git commit -m "backlog: <resumen corto de la tarea>"` (con el Co-Authored-By habitual).
5. Si falla 2 intentos de arreglo: revertir los cambios de código de la tarea (`git checkout -- .` sobre lo tocado), marcarla `[BLOQUEADA: <motivo en una línea>]`, commitear solo este archivo, y seguir con la siguiente.
6. Si quedan tareas sin marcar: continuar con la siguiente en el mismo turno si es posible; si el turno debe cerrar, `ScheduleWakeup` corto (60-90 segundos) repitiendo el mismo prompt de /loop. Si no quedan tareas (o todas las restantes están bloqueadas): reporte final al usuario y NO agendar más wakeups.
7. Nunca: tocar `.env`, tocar migraciones v1/v2, instalar dependencias no listadas en las tareas (excepción: `better-sqlite3` en la tarea 4), usar subagentes, ni pushear a ningún remoto.
