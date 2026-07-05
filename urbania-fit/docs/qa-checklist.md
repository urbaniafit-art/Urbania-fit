# Checklist de QA — URBANIA FIT

Checklist manual para correr en Android/iOS antes de considerar una fase
"probada en dispositivo" (todas las fases 0-7 quedaron marcadas en
`CLAUDE.md` como "sin probar en emulador" porque este entorno de desarrollo
no tiene emulador/dispositivo disponible — este documento es la guía para
cuando alguien lo corra por primera vez).

Cómo correr la app: `npm start` desde `urbania-fit/` y abrir con Expo Go
(Android/iOS) o `npm run android` para emulador Android directo.

## 0. Salud general (correr siempre antes de QA manual)

- [ ] `npx tsc --noEmit` sin errores
- [ ] `npm test` — todos los tests verdes
- [ ] `npx expo-doctor` — 20/20
- [ ] `npx expo export --platform android` bundlea sin error
- [ ] `npm run validate-seed` — 0 errores

## 1. Onboarding + Auth

- [ ] Primera apertura muestra el carrusel de onboarding (4 slides), no auth directo
- [ ] "Comenzar" lleva a login
- [ ] Registro con email nuevo crea cuenta y entra directo al setup wizard
- [ ] Registro con email ya usado muestra error (no crashea)
- [ ] Login con credenciales correctas entra a la app
- [ ] Login con contraseña incorrecta muestra error
- [ ] "¿Olvidó su contraseña?" completa el flujo mock y permite loguearse con la nueva
- [ ] Activar huella (si el dispositivo/emulador tiene fingerprint enrolado) y volver a abrir la app — debe ofrecer login por huella
- [ ] Cerrar la app a mitad del setup wizard y reabrir — debe volver al paso exacto donde quedó (`resolveSetupEntryRoute`)

## 2. Setup wizard

- [ ] Elegir género femenino → toda la app desde ahí en adelante usa paleta rosa (`#DC586D`)
- [ ] Elegir género masculino → paleta azul (`#5483B3`)
- [ ] Tipo de entrenamiento "Adulto mayor" + "gimnasio" aparece deshabilitado ("próximamente")
- [ ] Selector de días solo ofrece las combinaciones válidas para el tipo de entrenamiento elegido (gym 2/3/5, calistenia 3, adulto mayor 3/5)
- [ ] Paso de nivel no aparece si el tipo de entrenamiento no tiene niveles (`has_levels=false`)
- [ ] Equipamiento: seleccionar al menos 1 para poder continuar
- [ ] Lesiones: el disclaimer debe aceptarse explícitamente antes de continuar
- [ ] Al terminar el wizard, aterriza en Home con la rutina correcta ya asignada

## 3. Core loop de entrenamiento

- [ ] Home muestra semana/foco correctos según el ciclo actual
- [ ] "Ver rutina" muestra bloques/slots del día con nombres de ejercicio tocables
- [ ] Tocar un ejercicio abre su ficha (instrucciones + errores comunes)
- [ ] Iniciar sesión entra al player en fase warmup
- [ ] Una bi-serie/super-serie se ejecuta intercalada (A1, B1, descanso, A2, B2…), nunca "todo A y después todo B"
- [ ] El descanso corre con countdown real y sigue corriendo si la app pasa a background y vuelve
- [ ] Pausar/reanudar preserva el tiempo restante de descanso
- [ ] Sustituir un ejercicio a mitad de sesión muestra solo alternativas válidas (mismo patrón+músculo, complejidad ±1) y respeta equipamiento disponible
- [ ] Saltar un ejercicio no pierde el historial de series ya logueadas
- [ ] Gimnasio nivel 3: primera serie del ejercicio principal marca nota de 1-3RM; última serie es dropset (nunca en el complemento)
- [ ] Calistenia semana 3 corre en modo circuito (rondas), no serie por serie
- [ ] Cerrar sesión (summary) marca "me resultó fácil" y ofrece subir de nivel cuando corresponde
- [ ] Cerrar la app a mitad de una sesión y reabrir — recupera la sesión in-progress exacta (warmup/circuito/pairedWithNext intactos)
- [ ] La sesión completada aparece en Progreso (historial + gráfico de barras por semana)

## 4. Ciclo y ausencias (cambiar la fecha del sistema para probar)

- [ ] Ausencia de 1-4 días: no cambia nada
- [ ] Ausencia de 5-13 días: retoma la misma semana (no adelanta)
- [ ] Ausencia de 14+ días: reinicia en Semana 1
- [ ] Completar la Semana 4 y avanzar 7 días: rollover a Semana 1 (`cycle_rolled_over`)

## 5. Contenido (Fase 5)

- [ ] Nutrición: cambiar entre desayuno/almuerzo/cena filtra correctamente
- [ ] Videos: lista y detalle muestran placeholder (no hay archivos de video reales todavía)
- [ ] Comunidad: foro lista posts, detalle muestra comentarios, retos lista y detalle funcionan
- [ ] Artículos: lista y detalle
- [ ] Buscar: tabs todo/ejercicios/nutrición filtran correctamente, sin resultados muestra el estado vacío
- [ ] Rutinas por nivel: activar una rutina distinta pide confirmación y reinicia el ciclo en Semana 1
- [ ] Crear mi rutina: agregar ejercicios, guardar, ver en "Mis rutinas", eliminar
- [ ] Favoritos: favoritar/desfavoritar un ejercicio, un video y un artículo (ícono estrella) y verlos aparecer/desaparecer en la pestaña Favoritos

## 6. Perfil/settings (Fase 6)

- [ ] Editar perfil (nombre, datos físicos, objetivo, actividad) y confirmar que persiste tras cerrar/reabrir la app
- [ ] Activar el recordatorio diario: debe pedir permiso de notificaciones
- [ ] Con el recordatorio activo, cerrar la app completamente y esperar a la hora configurada — debe llegar la notificación local con la app cerrada
- [ ] Cambiar la hora del recordatorio reprograma la notificación (no quedan dos activas)
- [ ] Cambiar contraseña con la contraseña actual incorrecta muestra error
- [ ] Cambiar contraseña correctamente y volver a loguearse con la nueva
- [ ] Centro de notificaciones: marcar una como leída, marcar todas como leídas
- [ ] Cerrar sesión pide confirmación y vuelve a la pantalla de login

## 7. Estados vacíos y de error

- [ ] Cualquier lista de contenido sin datos muestra el texto de estado vacío correspondiente (no una pantalla en blanco)
- [ ] Forzar un error de datos (ej. desconectar almacenamiento si es posible, o inspeccionar manualmente) muestra el estado de error con botón "Reintentar" y que reintentar efectivamente recarga

## 8. Multiplataforma

- [ ] Repetir como mínimo la sección 3 (core loop) en iOS además de Android
- [ ] Verificar que el bottom nav y las safe areas se ven bien en un dispositivo con notch/isla dinámica
