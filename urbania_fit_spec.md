# URBANIA FIT — Especificación de contenido y lógica de entrenamiento

**Versión:** 1.0 · 2 de julio de 2026
**Fuente:** entrevista con el entrenador (6 rondas cerradas) + documentos de programas (gym 2/3/5 días × niveles 1-3, calistenia, calistenia en barras, adulto mayor).
**Destino:** implementación con Claude Code sobre Supabase (PostgreSQL) + Expo/React Native.

---

## 1. Contexto fijo del producto

- MVP de 12 pantallas: Login · Onboarding (bienvenida, datos personales, tipo de entrenamiento, días disponibles, nivel) · Core loop (Home, Detalle de rutina, Variantes de ejercicio, Sesión activa) · Historial · Perfil.
- Feature diferencial: pantalla de Variantes para sustituir un ejercicio por otro del mismo patrón de movimiento, filtrando por equipamiento disponible.
- Periodización de 4 semanas: Fuerza → Velocidad → Resistencia → Descarga (no aplica a adulto mayor, ver §6.4).
- Stack: Supabase (PostgreSQL, auth con Google) + Expo/React Native.

---

## 2. Taxonomía (Ronda 1 — cerrada)

### 2.1 Patrones de movimiento (15)

| id | Nombre | Ejemplos |
|---|---|---|
| `empuje_horizontal` | Empuje horizontal | Press de banca, flexiones, fondos (énfasis pecho) |
| `empuje_vertical` | Empuje vertical | Press militar, pike push-up, handstand push-up |
| `traccion_horizontal` | Tracción horizontal | Remo con barra, remo en barra baja, remo en máquina |
| `traccion_vertical` | Tracción vertical | Dominadas, jalón al pecho |
| `dominante_rodilla` | Dominante de rodilla (sentadilla) | Sentadilla, prensa, hack squat |
| `dominante_cadera` | Dominante de cadera (bisagra) | Peso muerto rumano, buenos días, hip thrust, kettlebell swing |
| `unilateral_pierna` | Unilateral de pierna | Zancadas, sentadilla búlgara, step-up, pistol squat |
| `core_antiextension` | Core anti-extensión | Planchas, isométricos, dead bug |
| `core_flexion` | Core flexión | Elevaciones de piernas, crunch, L-sit |
| `flexion_codo` | Flexión de codo (bíceps) | Curl con barra, mancuernas, polea |
| `extension_codo` | Extensión de codo (tríceps) | Press francés, extensión en polea, press cerrado, fondos entre bancos |
| `abduccion_aduccion_cadera` | Abducción/aducción de cadera | Abducción en máquina, almeja, Copenhagen plank, sentadilla sumo (énfasis aductor) |
| `elevacion_hombro` | Elevación de hombro | Elevaciones laterales, frontales, face pull |
| `flexion_plantar` | Flexión plantar (pantorrillas) | Elevación de talones de pie / sentado |
| `locomocion_cardio` | Locomoción/cardio | Trote en el lugar, jumping jacks, skipping, marcha |

Decisión: los ejercicios de aislamiento tienen patrón propio para que la sustitución sea siempre coherente (bíceps por bíceps, nunca remo por curl).

### 2.2 Equipamiento

**General (12):** `peso_corporal`, `barra`, `mancuernas`, `kettlebell`, `banda_elastica`, `polea` (incluye jalón al pecho, cruce, face pull), `barra_fija`, `paralelas`, `banco`, `trx`, `balon_medicinal`, `cajon`.

**Máquinas específicas (18):** se distinguen máquinas individuales (no existe el tipo genérico "máquina"). 15 principales: `maq_prensa`, `maq_hack`, `maq_smith`, `maq_extension_cuadriceps`, `maq_curl_femoral`, `maq_abduccion`, `maq_aduccion`, `maq_press_pecho`, `maq_pec_deck`, `maq_remo`, `maq_press_hombro`, `maq_fondos_asistidos`, `maq_hip_thrust`, `maq_patada_gluteo`, `maq_gemelos`. 3 opcionales/equivalentes: `maq_multi_hip` (cubre abducción, aducción y patada de glúteo), `maq_ghd` (cubre curl femoral), `maq_remo_t` (cubre remo en máquina).

Cada máquina principal tiene equivalentes declarados (campo `equivalent_equipment_ids` en el seed). Si el gimnasio del usuario no tiene la máquina, la pantalla de Variantes ofrece ejercicios equivalentes del mismo patrón y grupo muscular con el equipamiento equivalente.

### 2.3 Grupos musculares (13)

`pecho`, `espalda`, `hombros`, `biceps`, `triceps`, `antebrazo`, `cuadriceps`, `isquiotibiales`, `gluteos`, `aductores`, `abductores`, `pantorrillas`, `core`.

Las porciones específicas (pectoral superior, deltoides anterior, glúteo medio, etc.) viven solo como texto en las instrucciones. Cada ejercicio referencia `primary_muscle_group_id` + `synergist_muscle_ids[]`.

### 2.4 Tres dimensiones separadas (no mezclar)

1. **Nivel del usuario (1/2/3):** definido en onboarding; selecciona plantilla de rutina y tabla de periodización. Adulto mayor: nivel único (ver §6.4).
2. **Complejidad del ejercicio (`baja|media|alta|muy_alta`):** atributo del catálogo; se usa en la regla de sustitución.
3. **Orden de progresión (1/2/3):** variantes fácil/intermedia/difícil de un mismo ejercicio, agrupadas por `progression_group_id`. **Solo aplica a calistenia, calistenia en barras y adulto mayor.** En gym no hay variantes de progresión (progresión por carga); `progression_group_id` y `progression_order` son `null` en todos los ejercicios de gym.

---

## 3. Slots, sustitución y variantes (Ronda 2 — cerrada)

- **Regla de sustitución:** el reemplazo debe cumplir mismo `movement_pattern_id` + mismo `primary_muscle_group_id` + complejidad igual o ±1 (sobre la escala baja→media→alta→muy_alta).
- **Orden de presentación:** el orden Opción 1 → Opción 4 de las tablas del entrenador es la prioridad oficial en la pantalla de Variantes (campo `substitution_priority` en el seed).
- **Mínimos por slot:** gym = 4 sustituciones por ejercicio principal. Calistenia / barras / (futuro) casa = mínimo 2, completando la lista con variantes de progresión del mismo ejercicio si hace falta.
- **Falta de equipamiento:** se ofrece primero **otro ejercicio del mismo patrón con otro equipamiento** (sustitución), no una variante más fácil del mismo ejercicio.
- **Dos dimensiones nunca se mezclan en la lógica:** sustitución (cambio de ejercicio, vía patrón + equipamiento) y progresión (variantes 1-3 del mismo ejercicio, vía `progression_group_id`). En la UI de calistenia pueden convivir en la misma pantalla solo para completar el mínimo de 2.

---

## 4. Progresión, ausencias y ciclos (Ronda 3 — cerrada)

- **Variantes (fácil/intermedia/difícil):** el usuario las cambia manualmente cuando quiere, sin sugerencias de la app.
- **Nivel (1/2/3):** subir de nivel es siempre decisión del usuario. Triggers de sugerencia: el usuario marca **"me resultó fácil"**, o cumple **3 meses continuos** de uso en el nivel. En ambos casos la app felicita y ofrece: pasar al siguiente nivel / mantenerse.
- **Ausencias:**
  - 5 a 13 días sin entrenar → retoma en la misma semana del ciclo donde quedó. La ausencia actúa como recuperación (esto reemplaza la regla previa de "semana salteada = descarga automática que adelanta el ciclo": la ausencia corta NO adelanta el ciclo).
  - 14+ días → el ciclo completo se reinicia en Semana 1 — Fuerza.
  - Menos de 5 días → sin efecto.
- **Fin del ciclo de 4 semanas:** reinicio automático en Semana 1 con la misma rutina. El trigger de 3 meses (arriba) es el mecanismo de sugerencia de avance.

---

## 5. Generación de rutinas (Ronda 4 — cerrada)

### 5.1 Mapeo (tipo × días × nivel)

- El selector de días del onboarding muestra **solo los valores con plantilla existente**:

| Tipo de entrenamiento | Días disponibles | Niveles |
|---|---|---|
| Gym | 2, 3, 5 | 1, 2, 3 |
| Calistenia (sub-opción: piso / en barras) | 3 | 1, 2, 3 |
| Adulto mayor (sub-opción: casa / gimnasio) | 3, 5 | único |

- "En casa" (adulto general) queda **fuera del MVP** hasta tener planilla.
- Calistenia en barras es **sub-opción** de calistenia en el selector, no un tipo de primer nivel.

### 5.2 Estructura por tipo y nivel (fuente oficial: documentos del entrenador)

**Gym** — organizado por días → bloques por grupo muscular → 4-5 ejercicios por bloque (el 1° siempre es el principal/más pesado, simple):

| Nivel | Series por ejercicio | Estructura |
|---|---|---|
| 1 | 3 | Todos los ejercicios simples |
| 2 | 4 | 1° simple; del 2° en adelante, **bi-serie** con complemento del mismo grupo (A → B → descanso) |
| 3 | 6 | 1° simple a peso máximo (1ª serie cercana a 1-3RM, con calentamiento previo); del 2° en adelante, **super-serie** con complemento; **dropset** en la última serie del principal (bajar 20-30% y continuar a fallo técnico) |

Descansos gym (al cerrar cada ejercicio o bi/super-serie): Nivel 2 → Fuerza 90-120 s · Velocidad 120-150 s · Resistencia 30-45 s · Descarga 60 s. Nivel 3 → Fuerza 120-150 s · Velocidad 150-180 s · Resistencia 30-45 s · Descarga 60 s.

Distribución de días gym: 2 días = A (tren superior: pecho + espalda) / B (tren inferior: cuádriceps + isquios/glúteos) · 3 días = A (pecho y bíceps) / B (pierna completa y abdominales) / C (espalda y tríceps) · 5 días = 1 (cuádriceps + aductores) / 2 (pecho y bíceps) / 3 (hombro, pantorrillas y abdominales) / 4 (espalda y tríceps) / 5 (isquios + abductores, y glúteos).

**Calistenia (piso y barras)** — sesión full body idéntica los 3 días (no consecutivos, 48 h de descanso); lo que cambia por semana es el enfoque. Ejercicios por sesión: Nivel 1 = 6 · Nivel 2 = 7 · Nivel 3 = 8, ordenados de menor a mayor dificultad. Cada ejercicio con 3 variantes de progresión.

**Adulto mayor** — full body, sin impacto, baja complejidad. Esquema fijo: 2 series × 10-12 reps, descanso 60-90 s, tempo lento y controlado. 3 días = misma sesión; 5 días = rutinas A/B alternadas (lunes a viernes, finde de descanso). Sin niveles y sin ciclo de 4 semanas (Home siempre igual). Cada ejercicio tendrá 3 variantes fácil/intermedia/difícil (contenido a completar por el entrenador).

### 5.3 Periodización (tabla `periodization` del seed)

Calistenia y barras (por nivel; valores del documento):

| Nivel | Semana | Series × Reps | Tempo | Descanso |
|---|---|---|---|---|
| 1 | 1 Fuerza | 3 × 6-8 | 3-1-1 | 90 s |
| 1 | 2 Velocidad | 3 × 6-8 | Explosivo subida, bajada controlada | 120 s |
| 1 | 3 Resistencia | 3 × 12-15 (circuito) | Continuo y controlado | 30-45 s entre ejercicios, 90 s entre vueltas |
| 1 | 4 Descarga | 2 × 8-10 (variante más sencilla) | Lento y controlado | 90 s |
| 2 | 1 Fuerza | 4 × 6-8 | 3-1-1 | 90-120 s |
| 2 | 2 Velocidad | 4 × 6-8 | Explosivo | 120-150 s |
| 2 | 3 Resistencia | 3 × 12-15 (circuito) | Continuo | 30-45 s / 90 s vueltas |
| 2 | 4 Descarga | 2 × 8-10 | Lento y controlado | 90 s |
| 3 | 1 Fuerza | 4 × 6-8 | 3-1-1 | 120 s |
| 3 | 2 Velocidad | 4 × 5-6 | Máxima velocidad/potencia | 150 s |
| 3 | 3 Resistencia | 4 × 12-15 (circuito) | Continuo | 30-45 s / 90-120 s vueltas |
| 3 | 4 Descarga | 2-3 × 8-10 | Lento y controlado | 90-120 s |

Gym: las series por nivel y descansos por semana están en la tabla de §5.2. Los rangos de repeticiones por semana en gym se expresan cualitativamente en los documentos (pesado / explosivo con carga liviana / reps altas / carga mínima-técnica). **Ver ítem abierto en §9.**

### 5.4 Calentamiento

Forma parte de la rutina dentro de la app, con sus pasos y duraciones/reps según el documento de cada programa (campo `warmup[]` de cada `routine_template`).

### 5.5 Sesión activa (bi/super-series)

El complemento va pegado al principal como bloque: se realiza A, luego B, y por último el descanso. El descanso de la tabla se toma al cerrar cada ejercicio (simple o con complemento) antes de pasar al siguiente.

---

## 6. Contenido por ejercicio (Ronda 5 — cerrada)

### 6.1 Formato estándar de ficha

- **Músculos que intervienen:** grupo principal + sinergistas (texto puede mencionar porciones).
- **Ejecución:** 2-3 oraciones, tono formal ("usted"), estilo de las fichas de calistenia existentes.
- **Errores comunes:** 2-3 por ejercicio, una línea cada uno. Redactados por el asistente e incluidos en el borrador para revisión del entrenador.
- Los ejercicios de gym (hoy solo nombre) se completan con borradores redactados por el asistente, **sujetos a revisión del entrenador antes de ir a producción**.

### 6.2 Video

- Un video **por variante** (en gym, uno por ejercicio ya que no hay variantes).
- ~30 segundos, en **loop**, mudo, con **indicaciones escritas** en pantalla.
- **Ángulos múltiples.**
- El campo `video_placeholder` del seed describe qué debe mostrar cada video (posición inicial, fase clave, error a evitar).

### 6.3 Progresión en gym

No hay variantes fácil/intermedia/difícil en gym: la progresión es por carga sobre el mismo ejercicio. Las 4 opciones de cada tabla son **sustituciones**, no progresiones.

### 6.4 Adulto mayor

Tendrá 3 variantes por ejercicio (contenido a producir por el entrenador). Existe versión **en casa** (pared, silla, botellas — ya documentada) y versión **en gimnasio** con máquinas e implementos.

---

## 7. Casos borde (Ronda 6 — cerrada)

- **Lesiones/limitaciones:** el onboarding pregunta; la app NO filtra ejercicios por lesión en el MVP. Muestra un disclaimer con recomendación de consultar a un profesional de la salud. El disclaimer legal alcanza para el MVP.
- **Slot sin sustitución válida** (por el equipamiento del usuario, ni el mínimo disponible): el ejercicio **se salta y la sesión se acorta**. No se rellena con otro patrón.
- **Cambio a mitad de sesión** (ej.: máquina ocupada): el usuario abre Variantes desde la sesión activa; el reemplazo aplica **solo a esa sesión**.
- **Favoritos (feature agregada):** el usuario puede marcar un ejercicio como favorito; el favorito se convierte en el **ejercicio por defecto de ese slot** para las próximas sesiones. Implica una tabla `user_slot_favorites (user_id, routine_template_id, slot_order, exercise_id)` en la base (no forma parte del seed) y la acción de marcar en la pantalla de Variantes.

---

## 8. Ajustes propuestos al esquema del seed (con justificación)

1. **`routine_templates` con estructura de días y bloques** en lugar de slots planos: `days[] → blocks[] (muscle_group_id) → slots[]`. Los programas de gym se definen por día y bloque muscular; una lista plana pierde esa información que la UI (Detalle de rutina) necesita.
2. **`slots` con complemento:** `{ order, movement_pattern_id, default_exercise_id, complement_exercise_id, set_type: "simple"|"bi_serie"|"super_serie", substitution_ids[] }`. Los niveles 2 y 3 de gym definen el complemento pegado al principal; y el orden oficial de sustitución (Opción 1→4) debe persistirse.
3. **`equipment_types` con `category` ("general"|"maquina"), `status` ("principal"|"opcional") y `equivalent_equipment_ids[]`**, para implementar los equivalentes de máquinas decididos en Ronda 1.
4. **`training_types` con flags `has_levels` y `has_periodization`**, para que adulto mayor (false/false) no requiera lógica especial hardcodeada.
5. **`exercises.progression_group_id` y `progression_order` nullables** (null en todo gym).
6. **`periodization` con campo `focus_load` cualitativo** además de `reps`, porque en gym la intensidad semanal se define por carga y no por rango fijo de repeticiones.
7. **`exercises.week_variant_of`** (opcional, fase 2): en gym, las tablas definen ejecuciones distintas por semana (ej. "press de banca explosivo" en velocidad). Para el MVP se modelan como notas de la periodización (`tempo`/`focus_load`), no como ejercicios separados, para no cuadruplicar el catálogo.

---

## 9. Ítems abiertos (no bloquean la implementación, sí el contenido final)

1. **Rangos de repeticiones de gym por semana:** los documentos los expresan cualitativamente. El entrenador debe definir números (ej.: Fuerza 6-8 / Velocidad 5-6 con carga liviana / Resistencia 15-20 / Descarga 10-12 liviano) para que la app muestre objetivos concretos. El seed usa las descripciones cualitativas del documento mientras tanto.
2. **Descansos gym Nivel 1:** no explicitados en los encabezados consultados; el seed usa los de Nivel 2 como provisorios marcados con `"provisional": true`. Verificar contra el documento.
3. **Periodización calistenia niveles 2-3:** los valores de §5.3 provienen de los documentos, pero la atribución exacta N2/N3 debe verificarse contra el archivo original (posible ambigüedad de extracción). Marcados en el seed.
4. **Adulto mayor:** producir las 3 variantes por ejercicio y confirmar/completar la versión de gimnasio.
5. **Catálogo completo de ejercicios:** se genera por partes tras la aprobación del bloque de muestra (ver plan de entrega en el seed, parte 1).

---

## 10. Decisiones registradas por ronda (trazabilidad)

- **R1 Taxonomía:** Opción B de patrones (15, con aislamientos y core dividido); máquinas específicas + 3 opcionales con equivalentes; jalón al pecho modelado como `polea`; 13 grupos musculares gruesos; 3 dimensiones separadas (nivel / complejidad 4 valores / progresión 1-3).
- **R2 Slots:** sustitución = mismo patrón + mismo grupo principal + complejidad ±1; orden oficial = Opción 1→4; mínimo 4 (gym) / 2 (calistenia, completando con progresiones); ante falta de equipamiento primero sustitución, no progresión.
- **R3 Progresión:** variantes manuales sin sugerencia; nivel sugerido por "me resultó fácil" o 3 meses, decisión del usuario; ausencia 5-13 días retoma donde quedó, 14+ reinicia en Fuerza; fin de ciclo reinicia automático en Semana 1.
- **R4 Rutinas:** selector muestra solo días con plantilla; barras = sub-opción de calistenia; "en casa" fuera del MVP; adulto mayor entra con nivel único, sin ciclo, versiones casa y gimnasio, con 3 variantes; tablas del entrenador = fuente oficial; bloque A→B→descanso; calentamiento dentro de la rutina.
- **R5 Contenido:** gym sin variantes de progresión; fichas "Músculos + Ejecución" tono formal; borradores y errores comunes redactados por el asistente para revisión; video por variante, ~30 s, loop mudo con indicaciones escritas, ángulos múltiples; muestra de cuádriceps al final antes del catálogo completo.
- **R6 Casos borde:** onboarding pregunta lesiones + disclaimer (sin filtrado); slot sin opción se salta y acorta la sesión; cambio en sesión aplica solo a esa sesión; favoritos fijan el defecto del slot.
