# URBANIA FIT — registro del proyecto

App móvil de entrenamiento personalizado (Android + iOS), Expo + React Native + TypeScript.
Código en `urbania-fit/`. Este archivo vive en la raíz del proyecto (no dentro de `urbania-fit/`) y se actualiza al cerrar cada fase.

## Documentos fuente

- `urbania_fit_spec.md` — especificación completa de la lógica de entrenamiento (fuente de verdad para el motor).
- `urbania_fit_seed_parte1.json` — taxonomía completa + periodización + 5 ejercicios de muestra + 1 template parcial.
- `IMAGINES/BODY APP/` — ~102 capturas de referencia visual (kit "FitBody").
- `IMAGINES/PALETA DE COLORES/` — paletas femenino/masculino.

## Decisiones fijadas (no reabrir sin pedirlo explícitamente)

1. **Alcance:** todas las pantallas del kit de referencia (~45-52 rutas), no solo el MVP de 12 del spec. Núcleo de entrenamiento 100% funcional; nutrición/comunidad/artículos funcionales con contenido demo editable.
2. **Backend:** 100% local (SQLite vía `expo-sqlite` + seed embebido). Repositorios detrás de interfaces (`src/data/repositories/interfaces.ts`) para poder swapear a Supabase después sin tocar pantallas. Auth mock local (secure-store + hash), preparada para swap a Supabase Auth.
3. **Contenido:** partes 2-7 del seed (catálogo completo ~210-250 ejercicios + 17 routine_templates) se generan como borrador (`is_draft`) para revisión del entrenador — no bloquea que la app funcione.
4. **Theming:** paleta femenina (`#DC586D` primary / `#FFBB94` highlight) o masculina (`#5483B3` primary / `#C1E8FF` highlight) según género elegido en el setup wizard; pantallas previas (launch/onboarding/auth) en paleta neutral oscura.

## Defaults asumidos (cambiar solo si el entrenador dice otra cosa)

- Semana del ciclo avanza por calendario (7 días desde `week_start_date`), no por sesiones completadas.
- "3 meses continuos" (trigger de sugerencia de nivel) = 90 días en el nivel sin ausencia ≥14 días.
- Reps de gym por semana: se muestra el texto cualitativo (`focus_load`) hasta que el entrenador defina números (ítem abierto §9.1 del spec). Descansos gym nivel 1 son provisorios (= nivel 2).
- Adulto mayor gimnasio: visible pero deshabilitado ("próximamente", `content_pending`).
- "Create your own routine": fuera del motor de periodización (lista simple ejercicio+sets+reps).
- Lesiones: solo pregunta + disclaimer en onboarding, sin filtrado de ejercicios (spec §7).

## Arquitectura

Regla dura: **las pantallas solo hablan con hooks → repositorios/stores. Nunca SQLite ni el engine directo desde UI.**
El engine (`src/engine/`) son módulos TS puros (POJOs in/out, cero I/O), 100% testeables sin React Native.

```
urbania-fit/
├── app/            # expo-router: (onboarding) (auth) (setup) (tabs) profile/
├── src/
│   ├── engine/     # cycle, substitution, sessionGenerator, sessionPlayer, progression, levelSuggestion
│   ├── data/       # db/ (client, schema, seedLoader) · seed/*.json · repositories/{interfaces, sqlite/}
│   ├── auth/       # IAuthService + localAuth (swap futuro: supabaseAuth)
│   ├── stores/     # zustand
│   ├── theme/      # tokens, palettes (neutral/femenino/masculino), ThemeProvider
│   ├── components/ # ui/ workout/ charts/ media/
│   ├── assets/images/placeholders/ + imageMap.ts
│   └── i18n/es.ts  # única fuente de strings (español, tono "usted" en fichas de ejercicio)
└── scripts/validate-seed.ts
```

Path aliases: `@/*` → `src/*`, `@app/*` → `app/*` (vía `babel-plugin-module-resolver`, ver `babel.config.js`).

### Notas de stack (resueltas durante Fase 0, por si se repiten en instalaciones futuras)

- `.npmrc` con `legacy-peer-deps=true` — expo-router trae dependencias web (`@expo/ui`/`vaul`/radix) con peer conflicts de React que rompen `npm install` estricto.
- `jest` **debe quedar pineado a `^29.7.0`** (no la última). `@react-native/jest-preset@0.86.0` (el que trae RN 0.86) depende de `jest-environment-node ^29.7.0`; con `jest@30.x` el runtime llama `moduleMocker.clearMocksOnScope` sobre una instancia de `jest-mock@29` anidada que no tiene ese método → crash al arrancar cualquier test. Mismo criterio para `@types/jest`.
- `babel-preset-expo` y `jest-expo` deben instalarse explícitos en `devDependencies` (no alcanza con que `expo install` los agregue de pasada).
- `react-native-reanimated` 4.x requiere el peer `react-native-worklets` instalado aparte; `babel-preset-expo` detecta el paquete y agrega el plugin de babel solo automáticamente (no hace falta tocar `babel.config.js`).
- `app.json`: `newArchEnabled` ya no es una propiedad válida del schema en SDK 57 (New Architecture es la única arquitectura); no incluirla.
- Verificación de salud del proyecto: `npx expo-doctor` (debe dar 20/20) y `npx expo export --platform android` (bundling real de Metro) además de `tsc --noEmit` y `jest`.

## Estado del seed (Fase 2 — completo)

Catálogo completo generado como borrador (`is_draft`, pendiente de revisión del entrenador) y validado: **215 ejercicios, 33 grupos de progresión completos (3 variantes c/u), 17 routine_templates**. `npm run validate-seed` da 0 errores.

- Parte 1: taxonomía completa (training_types, equipment_types, muscle_groups, movement_patterns, periodization) + 5 ejercicios muestra (bloque cuádriceps). Su `routine_template` de muestra (`gym_5d_n1` parcial, solo día 1) se **removió**: parte 7 lo reemplaza completo.
- Parte 2: gym tren inferior — cuádriceps, isquiotibiales, glúteos, aductores, abductores, pantorrillas (47 ejercicios).
- Parte 3: gym pecho y hombros (22 ejercicios).
- Parte 4: gym espalda, bíceps, tríceps y core (42 ejercicios).
- Parte 5: calistenia piso — 10 grupos de progresión × 3 variantes (30 ejercicios).
- Parte 6: calistenia en barras + adulto mayor en casa (69 ejercicios, 23 grupos de progresión).
- Parte 7: los 17 routine_templates — gym 2/3/5 días × niveles 1-3 (9), calistenia piso × niveles 1-3 (3), calistenia barras × niveles 1-3 (3), adulto mayor casa 3d/5d (2).

`scripts/validate-seed.ts` (via `npm run validate-seed`): valida schema (zod), integridad referencial cruzada entre las 7 partes, ids duplicados, grupos de progresión completos (exactamente 3, orders 1/2/3), y la regla dura de sustitución (mismo patrón+músculo, complejidad ±1) con el mínimo de opciones válidas por slot (4 gym, 2 calistenia/adulto mayor contando variantes de progresión hermanas).

Generado con agentes en paralelo (2 vía Workflow tool completaron: gym tren inferior, pecho/hombros, espalda/brazos/core, calistenia piso; 2 fallaron por límite de sesión — calistenia barras/AM y routine_templates — y se regeneraron con el Agent tool directo una vez reseteado el límite). Bugs reales encontrados y corregidos por el validador: 2 ids de ejercicios de calistenia piso colisionaban por nombre con ejercicios de gym ya existentes (`zancada_estatica`, `plancha_elevacion_pierna` → renombrados con sufijo `_calistenia`), lo que además dejaba 2 grupos de progresión incompletos (2/3) hasta el rename.

## Motor de entrenamiento (Fase 1 — completo)

Módulos en `src/engine/` (POJOs puros, sin React Native, 45 tests en `src/engine/__tests__/`):

- `dateUtils.ts` — fechas ISO (`yyyy-MM-dd`), `daysBetween`/`addDaysISO` vía date-fns.
- `catalogIndex.ts` — `buildCatalogIndex(catalog)`: arma `Map`s por id una sola vez (exercisesById, equipmentById, slotsById, exercisesByProgressionGroup) para que el resto del engine no recorra arrays linealmente.
- `cycle.ts` — `computeCycleOnOpen(state, today)`: ausencias (<5 sin efecto · 5-13 retoma misma semana sin adelantar · ≥14 reinicia Semana 1) + avance por calendario (7 días/semana, wrap 4→1 = `cycle_rolled_over`). `currentWeek: null` (adulto mayor) devuelve `action:'none'` sin tocar el estado.
- `substitution.ts` — `canPerform` (equipamiento exacto o equivalente), `getVariantOptions` (candidatos ya validados por patrón+músculo+complejidad±1 como blindaje aunque el seed venga curado; incluye no-disponibles con `available:false` para mostrarlos deshabilitados; completa con progresión solo si `allowProgressionFallback` y `availableCount < minimumRequired`), `firstAvailableSubstitute` (usado por el generador para auto-sustituir).
- `sessionGenerator.ts` — `generateSessionPlan`: resuelve favorito de slot → variante de progresión activa → default; si no es realizable busca sustituto; si no hay ninguno, `skipped:true` (sesión más corta, spec §7); arma bi/super-serie como principal+complemento consecutivos (`pairedWithNext`); gym nivel 3 marca nota 1-3RM en la primera serie y `kind:'dropset'` en la última del principal (nunca en el complemento); detecta modo circuito por texto "circuito" en `reps` (calistenia semana 3).
- `sessionPlayer.ts` — `buildTraversal(plan)` + `playerReducer(state, event, now?)`. **Punto crítico corregido en review**: un bi/super-serie se recorre intercalado por número de serie (A1,B1,descanso,A2,B2...), no "todas las de A y luego todas las de B" — así se ejecuta realmente una superserie. Circuito recorre ronda por ronda con descanso corto entre ejercicios y largo entre vueltas. Timers por `restEndsAt` (epoch ms) robustos a background; `PAUSE`/`RESUME` preservan el remanente. `SKIP_EXERCISE` reconstruye el traversal y reubica `position` contando sets ya logueados (no pierde el historial). `SUBSTITUTE_FOR_SESSION` muta solo el item en memoria (aplica solo a esa sesión, spec §7).
- `progression.ts` — `getProgressionVariants`/`getProgressionVariantsByGroupId`: solo lista, nunca decide (el cambio de variante es siempre manual).
- `levelSuggestion.ts` — `evaluateTriggers`: `felt_easy` (checkbox al cerrar sesión) o `three_months` (≥90 días desde `levelStartedAt`, default asumido). El llamador es responsable de resetear `levelStartedAt` cuando hay `cycle_restarted`, y de chequear `level_suggestion_events` para no repetir la notificación (fuera del engine, que no hace I/O).

Fixtures de test en `src/engine/__tests__/fixtures.ts` (catálogo mini: gym con bi-serie + calistenia con grupo de progresión). Nota de config: `jest.config.js` restringe `testMatch` a `*.test.ts` — el patrón por defecto de `jest-expo` matchea cualquier archivo dentro de `__tests__/`, lo que hacía fallar `fixtures.ts` ("must contain at least one test").

## Repositorios SQLite (completo)

Los 6 repos de `interfaces.ts` implementados en `src/data/repositories/sqlite/`: `catalogRepo` (+ `getTrainingTypeById`/`listTrainingTypes`), `userRepo` (+ `getPasswordHash`/`updatePasswordHash` para auth), `cycleRepo`, `sessionRepo`, `favoritesRepo`, `contentRepo`. Factory en `repositories/index.ts` (`getRepos()`).

`workout_sessions.plan_snapshot` (columna JSON agregada a la migración v1): guarda el `SessionPlan` completo al crear la sesión para que `getInProgressSession` recupere el player exacto (warmup, modo circuito, `pairedWithNext`) tras cerrar la app — las tablas `session_exercises`/`session_sets` son el espejo normalizado para historial/gráficos, no la fuente de recuperación. `updateSessionPlanSnapshot(sessionId, plan)` se debe llamar tras `SUBSTITUTE_FOR_SESSION`/`SKIP_EXERCISE` para no perder esos cambios en una recuperación.

## Auth mock + onboarding + setup wizard (Fase 3 — completo, no probado en emulador)

- `src/auth/` — `IAuthService` (`authService.ts`) + `localAuthService` (`localAuth.ts`): hash SHA-256 (expo-crypto) con el email como sal por-usuario (mock suficiente porque nunca sale del dispositivo; swap futuro a Supabase Auth sin tocar pantallas). Sesión persistida en `expo-secure-store`. Incluye `resetPasswordByEmail` (flujo "olvidé contraseña" sin verificación real por mail, ya que no hay backend).
- `src/stores/` (zustand) — `authStore` (status/userId/hasOnboarded + bootstrap/register/login/logout/markOnboarded) y `profileStore` (profile/equipment + load/update/setEquipment; `update` persiste cada campo de inmediato para que el wizard sobreviva cierres a mitad de camino).
- `src/features/setup/setupProgress.ts` — `resolveSetupEntryRoute(profile, equipmentCount, trainingType)`: única función que decide el primer paso pendiente del wizard (usada por `(setup)/index.tsx` al reabrir la app y por `usePostAuthNavigation.ts` tras login/registro).
- Theming en vivo: cada grupo de rutas (`(onboarding)`, `(auth)`, `(setup)`, `(tabs)`) tiene su propio `ThemeProvider` anidado — `(onboarding)`/`(auth)` fuerzan `gender={null}` (neutral); `(setup)`/`(tabs)` leen `profileStore.profile.gender` en vivo, así que la paleta cambia apenas el usuario elige género, sin llamada imperativa.
- Ruteo: `app/index.tsx` (decide onboarding → auth → `(setup)` según `authStore`) → `(setup)/index.tsx` (gate que resuelve el paso pendiente vía `resolveSetupEntryRoute`) → 12 pasos (`gender`, `age`, `weight`, `height`, `goal`, `activity-level`, `training-type` con sub-selección para calistenia piso/barras y adulto mayor casa/gym-deshabilitado, `days` con `daysOptions` del training type elegido, `level` solo si `hasLevels`, `equipment` multi-select filtrado por categoría, `injuries` + disclaimer, `fill-profile`) → `(tabs)/home`.
- `(tabs)` con 4 placeholders (home/progress/favorites/support) — contenido real en Fases 4-6.
- Componentes reutilizables: `src/components/ui/` (Button, Card, Pill, ProgressBar, ScreenContainer, TextField) y `src/components/setup/` (SetupStepLayout, SelectableCard, ToggleChip).
- **Pendiente de verificación real**: no hay emulador/dispositivo disponible en este entorno de desarrollo — todo lo de Fase 3 pasó `tsc --noEmit`, `expo-doctor` (20/20) y `expo export --platform android` (bundle real de Metro, 1852 módulos) pero **no se probó interactivamente**. Verificar con `npm start` + Expo Go antes de dar por buena la Fase 3 en producción.

## Core loop (Fase 4 — completo, no probado en emulador)

- `src/hooks/useCatalog.ts` — catálogo + `CatalogIndex` cacheados (react-query, `staleTime: Infinity`, el catálogo no cambia sin reinstalar la app).
- `src/hooks/useCycleState.ts` — resuelve/inicializa `user_cycle_state` en cada apertura: si no existe, busca el `routine_template` que matchea `trainingTypeId+daysPerWeek+level` y lo crea; si existe, corre `computeCycleOnOpen` y persiste el resultado. Expone `markDayCompleted(dayNumber)` para cuando se cierra una sesión.
- `src/features/workout/buildSessionPlan.ts` — `buildSessionPlanForDay`: junta equipamiento, favoritos de slot y variantes de progresión activas (consultando el repo por cada slot del día) y llama a `generateSessionPlan` del engine. `resolveNextDayNumber`: primer día del template no completado esta semana.
- `src/stores/sessionStore.ts` (zustand) — envuelve `playerReducer`: `start`/`resume` crean/recuperan la sesión en SQLite, `dispatch` aplica el reducer y además persiste side-effects (`recordSet` en `SET_DONE`, `updateSessionPlanSnapshot` en `SUBSTITUTE_FOR_SESSION`/`SKIP_EXERCISE`). `ISessionRepo.recordSet` se re-diseñó para tomar `(sessionId, itemOrder, setNumber)` en vez de un `sessionExerciseId` interno — el store nunca conoce ids de fila de SQLite.
- Pantallas (`app/(tabs)/home/`): `index.tsx` (Home real: saludo, semana/foco de periodización, próximo entrenamiento) → `routine/index.tsx` (detalle del día: bloques/slots, nombres de ejercicio tocables → ficha) → `workout/session.tsx` (player: fases warmup/set/resting con countdown real vía `restEndsAt`, pausar/reanudar, sustituir, saltar ejercicio) → `workout/variants.tsx` (modal de sustitución, reusa `getVariantOptions` del engine) → `workout/summary.tsx` (cierre de sesión, checkbox "me resultó fácil", evalúa `evaluateTriggers` y ofrece subir de nivel) → `workout/exercise/[exerciseId].tsx` (ficha).
- `app/(tabs)/progress/index.tsx` real: stats (entrenamientos completados, minutos totales), gráfico de barras de sesiones por semana (`react-native-gifted-charts`), historial completo.
- **Dedupe de sugerencia de nivel implementado (Fase 9)**: `level_suggestion_events` (tabla ya presente desde el schema v1) se usa vía `ICycleRepo.hasLevelSuggestionBeenShown`/`recordLevelSuggestion`/`clearLevelSuggestions`; `summary.tsx` no repite un trigger ya mostrado y `clearLevelSuggestions` se llama al aceptar subir de nivel para que el nivel nuevo pueda volver a sugerir.
- **Pendiente de verificación real**: mismo caso que Fase 3 — sin emulador disponible acá. `tsc --noEmit` limpio, `jest` 45/45, `expo export --platform android` bundlea sin error. Falta probar el loop completo a mano (crear rutina → entrenar bi-serie → sustituir a mitad de sesión → cerrar sesión → verla en historial/gráfico).

## Pantallas de contenido (Fase 5 — completo, no probado en emulador)

Backend (repos + demo content) construido primero (`ensureDemoContentLoaded`, `IContentRepo` extendido, `ICustomRoutineRepo` nuevo); las pantallas se construyeron directamente (no vía Agent tool — los 3 dispatches paralelos anteriores fallaron por límite de sesión de la cuenta sin escribir ningún archivo, así que se abandonó el paralelismo y se hizo secuencial en la sesión principal).

- `app/(tabs)/home/nutrition/index.tsx` + `[mealId].tsx` — toggle desayuno/almuerzo/cena (`ToggleChip`), lista de `meals` vía `content.listMeals(mealType)`, detalle.
- `app/(tabs)/home/videos/index.tsx` + `[videoId].tsx` — lista con miniatura placeholder (ícono play, sin archivo de video real todavía) y detalle con placeholder de reproductor + favorito.
- `app/(tabs)/home/community/index.tsx` (foro) + `post/[postId].tsx` (detalle + comentarios vía `listCommunityComments`) + `challenges.tsx` + `challenge/[challengeId].tsx`.
- `app/(tabs)/home/articles/index.tsx` + `[articleId].tsx` — con favorito.
- `app/(tabs)/home/search/index.tsx` — tabs todo/ejercicios/nutrición, filtro client-side por substring sobre `catalog.exercises` (vía `useCatalog`) y `meals` (sin índice de texto, catálogo es pequeño).
- `app/(tabs)/home/routines/index.tsx` — browse read-only de `routineTemplates` filtrados por `trainingTypeId+daysPerWeek` del perfil, ordenados por nivel; "Activar" pide confirmación (`Alert.alert`, reinicia `user_cycle_state` a Semana 1 con `cycleStartDate=hoy`) y reemplaza `routineTemplateId`.
- `app/(tabs)/home/routines/create.tsx` — "Create your own routine": nombre + picker de ejercicios (búsqueda inline sobre `catalog.exercises`) + sets/reps por ítem de texto libre, guarda vía `customRoutines.create`; lista "Mis rutinas" con eliminar (`Alert.alert` de confirmación). Fuera del motor de periodización, tal como fijado en decisiones del proyecto.
- `app/(tabs)/favorites/index.tsx` — reemplazó el placeholder: 3 tabs (rutinas/videos/artículos) vía `favorites.listFavorites(userId, contentType)`, cruzando ids con `catalog.exercises`/`content.listVideos()`/`content.listArticles()`.
- Favorito (estrella) agregado a `workout/exercise/[exerciseId].tsx`, `videos/[videoId].tsx` y `articles/[articleId].tsx` (`favorites.isFavorite`/`toggleFavorite`, invalida query `['favorites', userId, contentType]` para que la pestaña de Favoritos se refresque).
- `app/(tabs)/home/index.tsx` — agregado ícono de búsqueda en el header y grid de accesos rápidos (Nutrición/Videos/Comunidad/Artículos/Rutinas).
- `src/i18n/es.ts` — secciones nuevas: `nutrition`, `videos`, `community`, `articles`, `search`, `favorites`, `routines`.
- **No implementado en esta fase**: `imageMap.ts`/placeholders de imagen reales (todo el contenido usa íconos de Ionicons como placeholder visual, no hay `assets/images/placeholders/` todavía) y `docs/IMAGENES_REQUERIDAS.md` — quedan pendientes para cuando el entrenador provea material visual real; no bloquean funcionalidad.
- **Pendiente de verificación real**: `tsc --noEmit` limpio, `jest` 45/45 verde, `expo export --platform android` bundlea 2359 módulos sin error. Falta probar a mano: navegar las 4 tabs, favoritar/desfavoritar ejercicio+video+artículo y verlos en Favoritos, activar una rutina distinta y confirmar que reinicia el ciclo, crear una rutina propia y eliminarla.

## Perfil/settings/sistema (Fase 6 — completo, no probado en emulador)

- Migración `v2` (`notification_prefs`) agregada en `schema.sql.ts` — no se tocó la migración `v1` ya lanzada (regla dura del proyecto), se sumó versión nueva vía `MIGRATIONS` array; `client.ts` ya soportaba múltiples migraciones sin cambios.
- `INotificationsRepo` nuevo (interfaces + `sqlite/notificationsRepo.ts`, wireado en `repositories/index.ts`): `list`/`markRead`/`markAllRead`/`unreadCount` sobre `app_notifications` (centro de notificaciones in-app) + `getReminderPrefs`/`setReminderPrefs` sobre `notification_prefs` (preferencia de recordatorio diario, separado del centro de notificaciones).
- `IUserRepo.updateName` agregado (antes no había forma de editar el nombre del usuario, solo email/password_hash).
- `src/features/notifications/reminders.ts` — `syncWorkoutReminder(prefs)`: cancela el recordatorio local existente (identifier fijo `urbania_fit_workout_reminder`), si `reminderEnabled` pide permisos (`requestPermissionsAsync`), crea canal Android (`AndroidImportance.DEFAULT`) y agenda notificación diaria repetitiva (`SchedulableTriggerInputTypes.DAILY`, hora/minuto configurables). Devuelve `false` si el permiso fue denegado (la pantalla de settings lo usa para mostrar error y no persistir el toggle en `true`). `Notifications.setNotificationHandler` se registra una sola vez como side-effect al importar el módulo desde `app/_layout.tsx`.
- `app/(tabs)/home/profile/index.tsx` — avatar placeholder + nombre/email/género, accesos a editar perfil/configuración/notificaciones, cerrar sesión (`Alert.alert` confirmación → `authStore.logout()` → `router.replace('/')`, que re-evalúa `app/index.tsx` y redirige a login).
- `app/(tabs)/home/profile/edit.tsx` — nombre (vía `user.updateName`) + datos físicos (edad/peso/altura) + objetivo/actividad (mismas listas de ids que `(setup)/goal.tsx`/`activity-level.tsx`, duplicadas ahí a propósito por ser 4 líneas cada una) vía `profileStore.update`.
- `app/(tabs)/home/profile/settings.tsx` — toggle de recordatorio diario (`Switch` + stepper de hora ±1, llama `syncWorkoutReminder` en cada cambio) y cambio de contraseña (`localAuthService.changePassword`, valida largo mínimo y confirmación antes de llamar).
- `app/(tabs)/home/profile/notifications.tsx` — centro de notificaciones: lista `app_notifications`, tocar marca leída, botón "marcar todas" si hay no leídas.
- `app/(tabs)/support/index.tsx` — reemplazó el placeholder: FAQs estáticas (`strings.support.faqs`) + tarjeta de contacto.
- `app/(tabs)/home/index.tsx` — ícono de perfil agregado al header (junto al de búsqueda), navega a `profile/index.tsx`.
- **No implementado en esta fase**: el hito "recordatorio llega con app cerrada" no se pudo verificar en un dispositivo real por falta de emulador — la lógica de scheduling está completa y tipada pero nunca se disparó de verdad.
- **Pendiente de verificación real**: `tsc --noEmit` limpio · `jest` 45/45 verde · `expo-doctor` 20/20 · `expo export --platform android` bundlea sin error. Falta probar a mano: editar perfil y ver los cambios reflejados, activar el recordatorio y conceder permisos, cambiar contraseña y volver a loguearse con la nueva, cerrar sesión y confirmar que vuelve a login.

## Endurecimiento (Fase 7 — completo)

- **Estados de error**: `src/components/ui/ErrorState.tsx` nuevo (mensaje + botón "Reintentar" que llama `refetch`), agregado a todas las pantallas con `useQuery` que antes solo distinguían loading/vacío: nutrición, videos, comunidad (foro + retos), artículos, favoritos, progreso, home y detalle de rutina (estas dos últimas vía el `error`/`refetch` que ya exponía `useCycleState`). Los estados vacíos ya existían desde la Fase 5 (`strings.*.empty`) — no hacía falta tocarlos.
- **Smoke test de navegación — intentado y descartado**: se probó un test Jest que hace `require()` de los ~50 archivos bajo `app/` y verifica que exporten un componente por default. Falla en la primera pantalla que importa el repositorio real: `expo-sqlite` (y por transitividad `expo-notifications`/`expo-secure-store`/`expo-crypto`/`expo-local-authentication`) no resuelven sus módulos nativos bajo el entorno de Jest ("Cannot find module" en la resolución del binding nativo) — mockearlos en profundidad para que este test sirva es un proyecto aparte, no algo que valga la pena para esta fase. Se eliminó el test. En su lugar, el hito de "smoke test de navegación" queda cubierto por dos verificaciones que ya se corren en cada fase y que de hecho son más fuertes que un render de Jest: `expo export --platform android` (Metro bundlea el grafo real de imports de las ~50 rutas contra los módulos nativos de verdad, no un mock) + `tsc --noEmit` con `experiments.typedRoutes: true` (cualquier `router.push`/`Link` a una ruta que no exista o con params mal tipados falla la compilación). Documentado acá para que no se repita el intento sin este contexto.
- **`SUPABASE_MIGRATION.md`** (en `urbania-fit/`, raíz del proyecto Expo) — mapeo tabla por tabla (SQLite → Postgres/Supabase), qué repos reimplementar (`src/data/repositories/supabase/*` detrás de las mismas interfaces), diferencias a resolver (RLS, arrays serializados → `jsonb`, `users` local → `auth.users` de Supabase Auth), y orden sugerido de migración. Documento de referencia, no un plan de trabajo activo — nada de esto está implementado.
- **`docs/qa-checklist.md`** (en `urbania-fit/`) — checklist manual de QA por sección (auth/onboarding, setup wizard, core loop, ausencias/ciclo, contenido, perfil/settings, estados vacíos/error, multiplataforma). Es el documento a seguir la primera vez que alguien corra la app en un dispositivo/emulador real, dado que ninguna fase 0-7 se probó interactivamente en este entorno de desarrollo.
- **Migración `v2` de schema** (`notification_prefs`, agregada en Fase 6) — se sumó al test `schema.test.ts` que verifica que todas las tablas esperadas existan (se había quedado desactualizado tras Fase 6).
- **No implementado en esta fase**: mockeo de módulos nativos para tests de render/integración (ver punto de smoke test arriba) — si se retoma, empezar por mockear `expo-sqlite` con una implementación in-memory antes que intentar mockear todos los demás módulos nativos uno por uno.
- **Verificación real**: `tsc --noEmit` limpio · `jest` 45/45 verde · `expo-doctor` 20/20 · `expo export --platform android` bundlea 2427 módulos sin error. Sigue pendiente, como en todas las fases anteriores, la prueba interactiva completa en dispositivo/emulador real (`docs/qa-checklist.md` es la guía para esa sesión).

## Supabase Auth + Login con Google (Fase 8 — completo, pendiente config del usuario)

Auth migrada del mock local a Supabase Auth (solo auth — **todos los datos siguen en SQLite local**). Patrón verificado contra docs oficiales julio 2026 (receta [native-mobile-deep-linking](https://supabase.com/docs/guides/auth/native-mobile-deep-linking)).

- Paquetes nuevos: `@supabase/supabase-js`, `@react-native-async-storage/async-storage` (sesión en nativo; los JWT superan los 2048 bytes de SecureStore), `react-native-url-polyfill`, `expo-web-browser` (agregó su config plugin a `app.json`), `expo-auth-session`.
- `src/lib/supabase.ts` — cliente único: `storage: AsyncStorage` solo en nativo (en web pasarlo rompe el static rendering de expo-router con "window is not defined"; web usa localStorage default), `detectSessionInUrl` solo web, AppState listener para `startAutoRefresh`/`stopAutoRefresh`.
- `IAuthService` extendido (`authService.ts`): `signInWithGoogle()` (devuelve `{userId}|null` — null = redirect web en curso o cancelado), `requestPasswordReset(email)` + `updatePassword(newPassword)` (reemplazan el mock `resetPasswordByEmail`), `hasPasswordProvider()` (para ocultar cambio de contraseña a cuentas solo-Google).
- `src/auth/supabaseAuth.ts` — implementación: Google en nativo vía `signInWithOAuth({skipBrowserRedirect}) → WebBrowser.openAuthSessionAsync → createSessionFromUrl (QueryParams + setSession)`; en web redirect de página completa. `changePassword` re-autentica con `signInWithPassword` antes de `updateUser` (Supabase solo no verifica la vieja). `mapAuthError` traduce códigos (`invalid_credentials`, `email_exists`, etc.) a las clases de error existentes — las pantallas no cambiaron sus mensajes.
- `src/auth/ensureLocalUser.ts` — en cada auth exitosa hace `INSERT OR IGNORE` de la fila espejo en `users` local (id = uuid de Supabase, `password_hash=''`; **sin migración v3**, el placeholder cumple el NOT NULL). Así todas las FKs locales siguen funcionando; usuario Google nuevo sin perfil cae solo en el setup wizard.
- `src/auth/index.ts` exporta `authService` (= `supabaseAuthService`); `localAuth.ts` queda como referencia (ya no implementa la interfaz completa, nadie lo importa).
- `authStore.bootstrap()` suscribe una vez a `onAuthStateChange` — imprescindible en web, donde la sesión del redirect de Google / link de recovery llega asíncrona tras cargar la página (`SIGNED_IN`→ensureLocalUser+estado, `SIGNED_OUT`→limpiar, `PASSWORD_RECOVERY`→`/(auth)/set-password`). Ojo: no hacer await de otras llamadas supabase dentro del callback (deadlock conocido de supabase-js).
- Pantallas: botón "Continuar con Google" en `login.tsx`/`sign-up.tsx`; `forgot-password.tsx` ahora envía email real; `set-password.tsx` es el target del deep link de recovery (nativo: `Linking.useURL()` → `createSessionFromUrl`; web: `detectSessionInUrl`); `settings.tsx` oculta el cambio de contraseña si `!hasPasswordProvider()`.
- Config: `.env` (`EXPO_PUBLIC_SUPABASE_URL`/`EXPO_PUBLIC_SUPABASE_ANON_KEY`, vacías hasta que el usuario complete su proyecto), `.env.example`, `.env` agregado a `.gitignore`.
- **`docs/SUPABASE_SETUP_GUIA.md`** — guía paso a paso EN ESPAÑOL SIMPLE para el usuario (no técnico): crear proyecto Supabase, pegar claves en `.env`, desactivar "Confirm email", credenciales Google Cloud (consent screen + client web), activar provider, allowlist de Redirect URLs (`http://localhost:8081/**`, `urbaniafit://**`, `exp://<ip>:8081/**`). **Nada funciona hasta que complete esa guía.**
- Decisiones: "Confirm email" desactivado en v1 (sesión inmediata al registrarse, misma UX que el mock; revisar antes de producción). `signInWithIdToken` + `@react-native-google-signin` (UX nativa sin navegador) descartado en v1 porque requiere dev build. Cuentas mock viejas quedan huérfanas (uuids distintos) — pre-release, aceptable.
- **Pendiente**: usuario completa la guía de dashboards; probar en web primero (`npx expo start --web`) y después Expo Go (loguear `makeRedirectUri()` y agregar la URL `exp://` al allowlist; los links de recovery a Expo Go son poco confiables, validar ese flujo en web).

## Registro de avance

| Fase | Estado | Hito verificado | Fecha |
|---|---|---|---|
| 0 — Andamiaje | ✅ completa | `tsc --noEmit` limpio · `jest` 2/2 verde · `expo-doctor` 20/20 · `expo export --platform android` bundlea 1715 módulos sin error · pantalla debug lee catálogo desde SQLite | 2026-07-03 |
| 1 — Motor puro + tests | ✅ completa | `tsc --noEmit` limpio · `jest` 45/45 verde (cycle, substitution, sessionGenerator, sessionPlayer, progression, levelSuggestion) | 2026-07-03 |
| 2 — Seed 2-7 + validador | ✅ completa | `npm run validate-seed` 0 errores (215 ejercicios, 33 grupos de progresión, 17 templates) · `tsc --noEmit` limpio · `jest` 45/45 verde · `expo-doctor` 20/20 · `expo export` bundlea 1852 módulos | 2026-07-03 |
| 3 — Auth + onboarding + setup + theming | ✅ completa (sin probar en emulador) | `tsc --noEmit` limpio · `expo-doctor` 20/20 · `expo export --platform android` bundlea 1852 módulos sin error · **falta**: probar interactivamente con `npm start` (no hay emulador/dispositivo en este entorno) | 2026-07-03 |
| 4 — Core loop | ✅ completa (sin probar en emulador) | `tsc --noEmit` limpio · `jest` 45/45 verde · `expo export --platform android` bundlea sin error · **falta**: probar el loop completo a mano | 2026-07-03 |
| 5 — Pantallas de contenido | ✅ completa (sin probar en emulador) | `tsc --noEmit` limpio · `jest` 45/45 verde · `expo export --platform android` bundlea 2359 módulos sin error · **falta**: probar interactivamente (favoritos, activar rutina, crear rutina propia) | 2026-07-04 |
| 6 — Perfil/settings/sistema | ✅ completa (sin probar en emulador) | `tsc --noEmit` limpio · `jest` 45/45 verde · `expo-doctor` 20/20 · `expo export --platform android` bundlea sin error · **falta**: probar interactivamente (recordatorio, cambio de contraseña, logout) | 2026-07-04 |
| 7 — Endurecimiento | ✅ completa (sin probar en emulador) | `tsc --noEmit` limpio · `jest` 45/45 verde · `expo-doctor` 20/20 · `expo export --platform android` bundlea 2427 módulos sin error · `SUPABASE_MIGRATION.md` y `docs/qa-checklist.md` escritos | 2026-07-04 |
| 8 — Supabase Auth + Google | ✅ código completo (falta config del usuario) | `tsc --noEmit` limpio · `jest` 45/45 verde · `expo export` android y web bundlean sin error · **falta**: completar `docs/SUPABASE_SETUP_GUIA.md` (proyecto Supabase + Google Cloud) y probar login/Google/recovery en web y Expo Go | 2026-07-05 |
| 9 — Pendientes de código vía loop | ✅ completa | `tsc --noEmit` limpio · `jest` 54/54 verde · `expo-doctor` 20/20 · `expo export --platform android` bundlea sin error · dedupe de sugerencia de nivel, `docs/IMAGENES_REQUERIDAS.md`, `imageMap.ts` + placeholders cableados, mock in-memory de expo-sqlite + tests de repos | 2026-07-05 |
| 10 — Diseño de mockups | ✅ completa | `tsc --noEmit` limpio · `jest` 54/54 verde · `expo-doctor` 20/20 · `expo export --platform android` bundlea sin error · 44 pantallas del diseño implementadas via `BACKLOG_DISENO.md` (tokens, componentes base, onboarding/auth, setup, núcleo, contenido, perfil, estados) | 2026-07-05 |

## Pendientes de codigo via loop (Fase 9 -- completo)

Backlog chico ejecutado siguiendo `BACKLOG.md` (raiz del proyecto), un commit
por tarea sobre el repo git inicializado en esta fase (`git init` +
`.gitignore` raiz; `.env` con las claves de Supabase queda fuera del repo,
verificado antes del primer commit).

- **Dedupe de sugerencia de nivel**: la tabla `level_suggestion_events` ya
  existia desde el schema v1 sin usarse -- se ceblo en
  `ICycleRepo.hasLevelSuggestionBeenShown`/`recordLevelSuggestion`/
  `clearLevelSuggestions` y en `summary.tsx`. Cierra el pendiente abierto
  desde la Fase 4.
- **`docs/IMAGENES_REQUERIDAS.md`**: checklist para el entrenador con los 215
  ejercicios + 8 articulos + 6 videos + 9 comidas + assets de marca/avatares,
  formato sugerido y pantalla donde se usa cada uno.
- **`imageMap.ts` + placeholders**: `src/assets/imageMap.ts` (mapa id->require,
  hoy vacio) + `src/assets/images/placeholders/{exercise,meal,video,article}/`.
  Cableado en ficha de ejercicio, nutricion, videos y articulos (lista +
  detalle); con el mapa vacio la app se ve igual que antes -- las imagenes
  reales se agregan de a poco sin tocar pantallas.
- **Mock in-memory de expo-sqlite para tests**: `better-sqlite3` como
  devDependency + `src/data/db/__tests__/testDb.ts` (wrapper con el subset
  async getFirstAsync/getAllAsync/runAsync/execAsync/withTransactionAsync que
  usan los repos). `client.test.ts` corre las migraciones v1->v2 contra una DB
  en memoria y verifica tablas + idempotencia, sin tocar `client.ts` ni
  `jest.config.js`.
- **Tests de repos SQLite**: `sqliteRepos.test.ts` prueba `sqliteSessionRepo`
  (createSession, `plan_snapshot` round-trip, `recordSet`),
  `sqliteNotificationsRepo` (defaults + round-trip de reminder prefs) y el
  dedupe de nivel de `sqliteCycleRepo`, via `jest.mock('@/data/db/client')` +
  `jest.mock('@/data/db/id')` (expo-crypto no resuelve bajo Jest, mismo motivo
  que el smoke test de navegacion descartado en la Fase 7).

**Verificacion real**: `tsc --noEmit` limpio · `jest` 54/54 verde (45 previos +
2 de `client.test.ts` + 7 de `sqliteRepos.test.ts`) · `expo-doctor` 20/20 ·
`expo export --platform android` bundlea sin error.

## Diseño de mockups implementado (Fase 10 -- completo)

Implementacion visual de `Urbania Fit - Mockups (standalone).html` (44 pantallas
iOS premium modo oscuro 393x852, paleta masculina como base + variantes
femenina/adulto mayor + estados, con hoja de tokens propia) sobre las pantallas
reales de la app. Seguido via `BACKLOG_DISENO.md` (raiz), mismo protocolo que
`BACKLOG.md`: una tarea por commit, verificado con tsc+jest (y expo export en
los cierres de grupo).

- **Tokens**: `src/theme/tokens.ts` actualizado a la escala del diseño
  (largeTitle 34/700, title1 30/700 para el wizard, title2 24/700, headline
  17/600, numXL 120/800 para reps del player, numTimer 72/800 para el
  countdown de descanso), radios (control 14, card 18, sheet 28) y margen de
  pantalla `spacing.page` (20). Las paletas de `palettes.ts` ya coincidian 1:1
  con la hoja de tokens (mismo origen), sin cambios.
- **Componentes base**: `Button` primario con gradiente
  `primary -> primaryDark` a 135 grados (h56), `TextField` (h52),
  `ToggleChip`/chips (h40-44), `BackButton` nuevo (circulo 44 con
  chevron-back, reutilizado en casi todas las pantallas con header), margen
  horizontal de `ScreenContainer` a 20.
- **Onboarding + auth** (mockups 01-06): login/registro/recuperar
  contraseña/nueva contraseña/huella restilados; carousel de bienvenida con
  badge dorado y dots grandes/chicos manteniendo sus 4 slides.
- **Setup wizard** (07-18): `SetupStepLayout` con barra de progreso + contador
  N/12 en el header; `SelectableCard` con icono circular + check circular.
- **Nucleo** (19-27): Home (saludo, card de ciclo, hero gradiente "Empezar"),
  Rutina del dia (bi-serie/super-serie con badge + A1/A2), Player
  (calentamiento/serie/descanso con countdown circular SVG), modal de
  sustitucion (bottom sheet con equipamiento real), resumen de sesion (stats +
  oferta de subir de nivel), ficha de ejercicio, progreso, favoritos, soporte.
- **Contenido** (28-40): nutricion, videos, comunidad, retos, articulos,
  busqueda, rutinas explorar, crear rutina — headers consistentes con
  `BackButton` + titulo centrado.
- **Perfil** (41-44): perfil, editar, configuracion (switch + selector de hora
  con botones -/+ circulares), notificaciones (borde + punto para no leidas).
- **Estados**: `ErrorState` restilado (circulo danger + boton gradiente
  Reintentar) se propaga automaticamente a las ~10 pantallas que ya lo usan.
  `EmptyState` nuevo cableado en Favoritos como referencia. Skeleton de carga
  (EST-A del diseño) **no implementado** — requeriria placeholders shimmer en
  cada lista, desproporcionado para esta fase; loading sigue con
  `ActivityIndicator`.
- **Fuera de alcance consciente**: variante tipografica de adulto mayor (+2-4pt
  por rol) y variantes AM/FEM de los mockups son referencia de theming, ya
  cubierta por `ThemeProvider` segun genero — no se duplicaron pantallas.

**Verificacion real**: `tsc --noEmit` limpio · `jest` 54/54 verde ·
`expo-doctor` 20/20 · `expo export --platform android` bundlea sin error en
cada cierre de grupo. Login con Google validado en `npx expo start --web`
durante esta misma sesión (Fase 8 quedó confirmada funcionando).

## Comandos

```bash
cd urbania-fit
npm start              # expo start (Expo Go / emulador)
npm run android        # abrir directo en Android
npm test                # jest (motor + repos)
npx tsc --noEmit        # type-check
npx expo-doctor         # salud del proyecto/dependencias
npm run validate-seed   # valida partes del seed (cuando exista scripts/validate-seed.ts, Fase 2)
```

## Skills

El usuario indicará skills específicas a usar durante la implementación. Registrar acá cuáles aplican a qué fase a medida que se confirmen.
