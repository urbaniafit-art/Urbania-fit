# Imagenes y videos requeridos

Checklist de todo el material visual que falta para que la app deje de mostrar
iconos de Ionicons como placeholder. Nada de esto bloquea el funcionamiento
de la app -- es contenido a sumar cuando el entrenador lo provea. Ver
`imageMap.ts` (tarea 3 del backlog) para como se cablea cada imagen una vez
que exista.

## 1. Ejercicios (215 en total)

Formato sugerido: **foto** 4:3 o 1:1, JPG/PNG, minimo 800x600px (una foto de
demostracion de la posicion principal del ejercicio) + opcional **video**
corto (10-20s, MP4, loop) mostrando la ejecucion completa. Se muestran en
`app/(tabs)/home/workout/exercise/[exerciseId].tsx` (ficha de ejercicio) y en
las listas de rutina/busqueda (miniatura).

### Parte 1 — Muestra (cuadriceps gym) (5 ejercicios)

| id | nombre |
|---|---|
| `sentadilla_barra` | Sentadilla con barra
| `sentadilla_frontal_barra` | Sentadilla frontal con barra
| `prensa_piernas_pies_bajos` | Prensa de piernas (pies bajos, énfasis cuádriceps)
| `extension_cuadriceps_maquina` | Extensión de cuádriceps en máquina
| `aduccion_cadera_maquina` | Aducción de cadera en máquina

### Parte 2 — Gym tren inferior (cuadriceps, isquiotibiales, gluteos, aductores, abductores, pantorrillas) (47 ejercicios)

| id | nombre |
|---|---|
| `sentadilla_goblet` | Sentadilla Goblet con Mancuerna
| `sentadilla_hack` | Sentadilla en Máquina Hack
| `sentadilla_smith` | Sentadilla en Máquina Smith
| `spanish_squat` | Sentadilla Española con Banda
| `extension_cuadriceps_una_pierna` | Extensión de Cuádriceps Unilateral en Máquina
| `sentadilla_bulgara` | Sentadilla Búlgara con Mancuernas
| `zancadas_con_peso` | Zancadas Caminando con Mancuernas
| `step_up_con_peso` | Step-Up con Mancuernas sobre Cajón
| `prensa_unilateral` | Prensa de Piernas Unilateral
| `zancada_estatica` | Zancada Estática con Mancuernas
| `peso_muerto_rumano_barra` | Peso Muerto Rumano con Barra
| `peso_muerto_rumano_mancuernas` | Peso Muerto Rumano con Mancuernas
| `buenos_dias_barra` | Buenos Días con Barra
| `curl_femoral_tumbado_maquina` | Curl Femoral Tumbado en Máquina
| `curl_femoral_sentado_maquina` | Curl Femoral Sentado en Máquina
| `kettlebell_swing` | Kettlebell Swing
| `curl_femoral_polea_tobillo` | Curl Femoral de Pie en Polea con Tobillera
| `hip_thrust_maquina` | Hip Thrust en Máquina
| `hip_thrust_barra` | Hip Thrust con Barra
| `patada_gluteo_maquina` | Patada de Glúteo en Máquina
| `puente_gluteo_barra` | Puente de Glúteo con Barra
| `peso_muerto_sumo_barra` | Peso Muerto Sumo con Barra
| `patada_gluteo_polea` | Patada de Glúteo en Polea
| `elevacion_cadera_pie_elevado_banco` | Elevación de Cadera con Pies Elevados en Banco
| `patada_gluteo_banda_elastica` | Patada de Glúteo con Banda Elástica
| `peso_muerto_sumo_mancuerna` | Peso Muerto Sumo con Mancuerna
| `aduccion_polea` | Aducción de Cadera en Polea
| `aduccion_mancuerna` | Aducción de Cadera Tumbado con Mancuerna
| `sentadilla_sumo_aductor` | Sentadilla Sumo con Mancuerna
| `zancada_lateral_mancuerna` | Zancada Lateral con Mancuerna
| `copenhagen_plank_apoyo_rodilla` | Plancha Copenhague con Apoyo en Rodilla (Regresión)
| `copenhagen_plank` | Plancha Copenhague
| `sentadilla_sumo_barra` | Sentadilla Sumo con Barra
| `abduccion_cadera_maquina` | Abducción de Cadera en Máquina
| `almeja_banda_elastica` | Almeja con Banda Elástica
| `elevacion_lateral_pierna_tumbado` | Elevación Lateral de Pierna Tumbado
| `monster_walk_banda` | Monster Walk con Banda Elástica
| `abduccion_cadera_polea` | Abducción de Cadera en Polea
| `patada_lateral_pierna_de_pie` | Patada Lateral de Pierna de Pie con Banda
| `abduccion_cadera_tumbado_con_peso_tobillo` | Abducción de Cadera Tumbado con Peso en Tobillo
| `elevacion_talones_de_pie_maquina` | Elevación de Talones de Pie en Máquina
| `elevacion_talones_sentado_maquina` | Elevación de Talones Sentado en Máquina
| `elevacion_talones_barra` | Elevación de Talones de Pie con Barra
| `elevacion_talones_mancuerna_unilateral` | Elevación de Talones Unilateral con Mancuerna
| `elevacion_talones_prensa` | Elevación de Talones en Prensa de Piernas
| `elevacion_talones_salto_pliometrico` | Elevación de Talones con Salto Pliométrico
| `elevacion_talones_banda_elastica` | Elevación de Talones con Banda Elástica

### Parte 3 — Gym pecho y hombros (22 ejercicios)

| id | nombre |
|---|---|
| `press_banca_barra` | Press de banca con barra
| `press_inclinado_mancuernas` | Press inclinado con mancuernas
| `press_banca_maquina` | Press de pecho en máquina
| `aperturas_pec_deck` | Aperturas en pec deck
| `press_banca_inclinado_smith` | Press inclinado en máquina Smith
| `cruce_poleas_pecho` | Cruce de poleas para pecho
| `fondos_paralelas_pecho` | Fondos en paralelas (énfasis pecho)
| `flexiones_lastre` | Flexiones de brazos con lastre
| `press_hombro_maquina` | Press de hombro en máquina
| `press_hombro_polea_pie` | Press de hombro de pie en polea
| `press_militar_smith` | Press militar en máquina Smith
| `press_mancuernas_sentado` | Press de hombro sentado con mancuernas
| `press_arnold_mancuernas` | Press Arnold con mancuernas
| `press_militar_barra` | Press militar con barra
| `pike_push_up` | Flexión pike (press de hombro con peso corporal)
| `elevaciones_laterales_mancuernas` | Elevaciones laterales con mancuernas
| `elevaciones_laterales_polea` | Elevaciones laterales en polea baja
| `elevacion_frontal_mancuernas` | Elevación frontal con mancuernas
| `elevacion_frontal_polea` | Elevación frontal en polea baja
| `pajaro_mancuernas_inclinado` | Pájaro (reverse fly) con mancuernas inclinado
| `face_pull_polea` | Face pull en polea alta
| `reverse_fly_maquina_pec_deck` | Aperturas posteriores en pec deck (reverse fly)

### Parte 4 — Gym espalda, biceps, triceps y core (42 ejercicios)

| id | nombre |
|---|---|
| `remo_maquina` | Remo en máquina (agarre neutro)
| `remo_polea_baja` | Remo en polea baja con agarre cerrado
| `remo_mancuerna_un_brazo` | Remo con mancuerna a un brazo
| `remo_t_maquina` | Remo en T en máquina
| `remo_invertido_trx` | Remo invertido en TRX
| `remo_barra` | Remo con barra (Bent-over row)
| `remo_pendlay` | Remo Pendlay
| `jalon_pecho_polea` | Jalón al pecho en polea (agarre ancho)
| `jalon_agarre_neutro` | Jalón al pecho con agarre neutro
| `jalon_polea_unilateral` | Jalón al pecho unilateral en polea
| `dominadas_asistidas_maquina` | Dominadas asistidas en máquina
| `jalon_agarre_supino` | Jalón al pecho con agarre supino
| `dominadas_pronas` | Dominadas con agarre prono
| `dominadas_lastradas` | Dominadas con lastre
| `curl_polea_baja` | Curl de bíceps en polea baja
| `curl_mancuernas_alterno` | Curl alterno con mancuernas
| `curl_barra_recta` | Curl con barra recta
| `curl_martillo_mancuernas` | Curl martillo con mancuernas
| `curl_predicador_scott` | Curl predicador en banco Scott
| `curl_arana_ez` | Curl araña con barra EZ
| `curl_21_barra` | Curl 21 con barra
| `extension_triceps_polea_cuerda` | Extensión de tríceps en polea con cuerda
| `patada_triceps_mancuerna` | Patada de tríceps con mancuerna
| `press_frances_barra` | Press francés con barra
| `fondos_banco_triceps` | Fondos entre bancos
| `extension_triceps_mancuerna_un_brazo` | Extensión de tríceps con mancuerna a un brazo
| `press_cerrado_barra` | Press de banca con agarre cerrado
| `fondos_paralelas_triceps` | Fondos en paralelas (énfasis tríceps)
| `plancha_abdominal` | Plancha abdominal
| `dead_bug_basico` | Dead bug básico
| `plancha_elevacion_pierna` | Plancha con elevación de pierna
| `dead_bug_carga_mancuerna` | Dead bug con mancuerna
| `plancha_inestable_trx` | Plancha con pies en TRX
| `rollout_barra` | Rollout con barra (rueda abdominal)
| `plancha_lateral_mancuerna` | Plancha lateral con mancuerna
| `crunch_polea_alta` | Crunch en polea alta (de rodillas)
| `crunch_balon_medicinal` | Crunch con balón medicinal
| `elevacion_piernas_colgado_rodillas` | Elevación de rodillas colgado
| `crunch_banco_declinado` | Crunch en banco declinado
| `situp_ghd_maquina` | Sit-up en máquina GHD
| `elevacion_piernas_colgado_extendidas` | Elevación de piernas extendidas colgado
| `l_sit_paralelas` | L-sit en paralelas

### Parte 5 — Calistenia piso (10 grupos de progresion x 3 variantes) (30 ejercicios)

| id | nombre |
|---|---|
| `flexion_rodillas_pecho` | Flexión de brazos con apoyo de rodillas
| `flexion_brazos_estandar` | Flexión de brazos estándar
| `flexion_pies_elevados_cajon` | Flexión de brazos con pies elevados en cajón
| `flexion_pica_asistida` | Flexión pica asistida
| `flexion_pica_estandar` | Flexión pica estándar
| `flexion_pica_pies_elevados` | Flexión pica con pies elevados en cajón
| `remo_banda_asistido` | Remo con banda elástica asistido
| `remo_banda_estandar` | Remo con banda elástica estándar
| `remo_banda_unilateral` | Remo con banda elástica a una mano
| `sentadilla_asistida_banco` | Sentadilla asistida con apoyo en banco
| `sentadilla_aire_libre` | Sentadilla al aire libre
| `sentadilla_pistol_asistida_cajon` | Sentadilla pistol asistida con apoyo en cajón
| `puente_gluteo_basico` | Puente de glúteo
| `puente_gluteo_unipodal` | Puente de glúteo unipodal
| `hip_thrust_elevado_banco` | Hip thrust con pies elevados en banco
| `zancada_estatica_calistenia` | Zancada estática
| `zancada_caminando` | Zancada caminando
| `zancada_bulgara_banco` | Zancada búlgara con pie elevado en banco
| `plancha_rodillas_apoyadas` | Plancha de antebrazos con rodillas apoyadas
| `plancha_antebrazos_estandar` | Plancha de antebrazos estándar
| `plancha_elevacion_pierna_calistenia` | Plancha con elevación de pierna
| `crunch_abdominal_basico` | Crunch abdominal básico
| `elevacion_rodillas_pecho` | Elevación de rodillas al pecho
| `elevacion_piernas_rectas` | Elevación de piernas rectas
| `elevacion_talones_piso` | Elevación de talones en el piso
| `elevacion_talones_cajon` | Elevación de talones en cajón con rango completo
| `elevacion_talones_unipodal_cajon` | Elevación de talones unipodal en cajón
| `escalador_lento` | Escalador lento
| `escalador_estandar` | Escalador estándar
| `escalador_cruzado_rapido` | Escalador con rodilla cruzada rápida

### Parte 6 — Calistenia en barras + adulto mayor en casa (69 ejercicios)

| id | nombre |
|---|---|
| `dominada_negativa_barras` | Dominada negativa
| `dominada_asistida_banda_barras` | Dominada asistida con banda elástica
| `dominada_completa_barras` | Dominada completa
| `remo_invertido_rodillas_flexionadas_barras` | Remo invertido con rodillas flexionadas
| `remo_invertido_piernas_extendidas_barras` | Remo invertido con piernas extendidas
| `remo_invertido_pies_elevados_barras` | Remo invertido con pies elevados
| `fondos_paralelas_pies_apoyados_barras` | Fondos en paralelas con pies apoyados
| `fondos_paralelas_completo_barras` | Fondos en paralelas completo
| `fondos_paralelas_pausa_barras` | Fondos en paralelas con pausa
| `pike_push_up_pies_elevados_barras` | Pike push-up con pies elevados
| `hspu_asistido_pared_barras` | Flexión de hombros en pared asistida
| `hspu_completo_barras` | Flexión de hombros en pino completa
| `sentadilla_una_pierna_asistida_trx_barras` | Sentadilla a una pierna asistida en TRX
| `sentadilla_una_pierna_cajon_barras` | Sentadilla a una pierna con apoyo en cajón
| `pistol_squat_completo_barras` | Sentadilla a una pierna completa (pistol squat)
| `plancha_manos_trx_barras` | Plancha con manos en TRX
| `plancha_pies_trx_barras` | Plancha con pies en TRX
| `plancha_pies_trx_toque_hombro_barras` | Plancha con pies en TRX y toque de hombro
| `elevacion_rodillas_colgado_barras` | Elevación de rodillas colgado de barra
| `elevacion_piernas_semiflexionadas_colgado_barras` | Elevación de piernas semiflexionadas colgado de barra
| `elevacion_piernas_rectas_colgado_barras` | Elevación de piernas rectas colgado (L-sit en barra)
| `zancada_bulgara_trx_manos_barras` | Zancada búlgara con sujeción de manos en TRX
| `zancada_bulgara_pie_trx_barras` | Zancada búlgara con pie trasero en TRX
| `zancada_bulgara_pie_trx_pausa_barras` | Zancada búlgara con pie trasero en TRX y pausa isométrica
| `curl_biceps_banda_floja_barras` | Curl de bíceps con banda elástica floja
| `curl_biceps_banda_media_barras` | Curl de bíceps con banda elástica media
| `curl_biceps_banda_fuerte_barras` | Curl de bíceps con banda elástica fuerte
| `extension_triceps_banda_floja_barras` | Extensión de tríceps con banda elástica floja
| `extension_triceps_banda_media_barras` | Extensión de tríceps con banda elástica media
| `extension_triceps_banda_fuerte_barras` | Extensión de tríceps con banda elástica fuerte
| `sentadilla_silla_apoyo_manos_am` | Sentadilla en silla con apoyo de manos
| `sentadilla_silla_sin_apoyo_am` | Sentadilla en silla sin apoyo de manos
| `sentadilla_silla_pausa_am` | Sentadilla en silla con mini-pausa
| `puente_gluteo_rango_parcial_am` | Puente de glúteo con rango parcial
| `puente_gluteo_rango_completo_am` | Puente de glúteo con rango completo
| `puente_gluteo_pausa_am` | Puente de glúteo con mini-pausa arriba
| `flexion_pared_lejos_am` | Flexión de pared, parado lejos
| `flexion_pared_cerca_am` | Flexión de pared, parado más cerca
| `flexion_inclinada_banco_am` | Flexión inclinada en mesa o banco
| `remo_sentado_banda_floja_am` | Remo sentado con banda elástica floja
| `remo_sentado_banda_media_am` | Remo sentado con banda elástica media
| `remo_sentado_banda_fuerte_am` | Remo sentado con banda elástica fuerte
| `plancha_apoyo_pared_am` | Plancha con apoyo en pared
| `plancha_rodillas_piso_am` | Plancha con rodillas apoyadas en el piso
| `plancha_antebrazos_breve_am` | Plancha de antebrazos breve
| `elevacion_lateral_sin_peso_am` | Elevación lateral de hombros sin peso
| `elevacion_lateral_botella_liviana_am` | Elevación lateral con botella liviana
| `elevacion_lateral_botella_llena_am` | Elevación lateral con botella más llena
| `elevacion_talones_sentado_am` | Elevación de talones sentado (silla)
| `elevacion_talones_pie_apoyo_am` | Elevación de talones de pie con apoyo
| `elevacion_talones_pie_sin_apoyo_am` | Elevación de talones de pie sin apoyo
| `marcha_en_el_lugar_lenta_am` | Marcha en el lugar, ritmo lento
| `marcha_en_el_lugar_moderada_am` | Marcha en el lugar, ritmo moderado
| `marcha_en_el_lugar_rodillas_am` | Marcha en el lugar con elevación de rodillas
| `step_up_bajo_apoyo_manos_am` | Step-up bajo con apoyo de manos
| `step_up_bajo_sin_apoyo_am` | Step-up bajo sin apoyo de manos
| `step_up_escalon_alto_am` | Step-up con escalón levemente más alto
| `jalon_banda_floja_am` | Jalón asistido con banda elástica floja
| `jalon_banda_media_am` | Jalón asistido con banda elástica media
| `jalon_banda_fuerte_am` | Jalón asistido con banda elástica fuerte
| `abduccion_cadera_banda_floja_am` | Abducción de cadera sentado con banda floja
| `abduccion_cadera_banda_media_am` | Abducción de cadera sentado con banda media
| `abduccion_cadera_banda_fuerte_am` | Abducción de cadera sentado con banda fuerte
| `curl_biceps_sentado_sin_peso_am` | Curl de bíceps sentado sin peso
| `curl_biceps_sentado_botella_liviana_am` | Curl de bíceps sentado con botella liviana
| `curl_biceps_sentado_botella_llena_am` | Curl de bíceps sentado con botella más llena
| `extension_triceps_sentado_sin_peso_am` | Extensión de tríceps sentado sin peso
| `extension_triceps_sentado_botella_liviana_am` | Extensión de tríceps sentado con botella liviana
| `extension_triceps_sentado_botella_llena_am` | Extensión de tríceps sentado con botella más llena

## 2. Articulos (8)

Formato sugerido: imagen de portada 16:9, JPG/PNG, minimo 1200x675px. Se
muestran en `app/(tabs)/home/articles/index.tsx` (miniatura en lista) y
`[articleId].tsx` (portada del detalle).

| id | titulo | categoria |
|---|---|---|
| `art_calentamiento` | Por qué nunca debería saltarse el calentamiento | Entrenamiento
| `art_descanso_series` | Cuánto descansar entre series según su objetivo | Entrenamiento
| `art_tecnica_vs_peso` | Técnica antes que peso: por qué importa | Entrenamiento
| `art_progresion_calistenia` | Cómo avanzar de variante en calistenia sin lastimarse | Calistenia
| `art_proteina_diaria` | Cuánta proteína necesita realmente por día | Nutrición
| `art_hidratacion` | Hidratación y rendimiento en el entrenamiento | Nutrición
| `art_sueno_recuperacion` | El sueño es parte del entrenamiento | Recuperación
| `art_adulto_mayor_seguridad` | Entrenamiento seguro para adultos mayores | Adulto mayor

## 3. Videos (6)

Formato sugerido: video real MP4 (1-3 min) + miniatura JPG/PNG 16:9. Hoy
`videos/[videoId].tsx` solo muestra un placeholder de reproductor (icono
play) -- falta tanto el archivo de video como la miniatura. Se muestran en
`app/(tabs)/home/videos/index.tsx` (miniatura) y `[videoId].tsx` (reproductor
+ miniatura).

| id | titulo | categoria |
|---|---|---|
| `vid_sentadilla_tecnica` | Técnica de sentadilla con barra | Piernas
| `vid_press_banca_tecnica` | Técnica de press de banca | Pecho
| `vid_dominadas_progresion` | Progresión hacia la primera dominada | Espalda
| `vid_plancha_correcta` | Cómo hacer una plancha correctamente | Core
| `vid_peso_muerto_rumano` | Peso muerto rumano paso a paso | Piernas
| `vid_movilidad_hombro` | Movilidad de hombro pre-entrenamiento | Movilidad

## 4. Comidas (9)

Formato sugerido: foto del plato, 4:3 o 1:1, JPG/PNG, minimo 800x600px. Se
muestran en `app/(tabs)/home/nutrition/index.tsx` (miniatura en lista) y
`[mealId].tsx` (foto del detalle).

| id | tipo | titulo |
|---|---|---|
| `meal_avena_frutas` | breakfast | Avena con frutas y semillas
| `meal_huevos_palta` | breakfast | Huevos revueltos con palta y tostadas integrales
| `meal_yogur_granola` | breakfast | Yogur griego con granola casera
| `meal_pollo_arroz` | lunch | Pollo grillado con arroz integral y vegetales
| `meal_ensalada_atun` | lunch | Ensalada de atún con garbanzos
| `meal_carne_batata` | lunch | Carne magra con batata al horno
| `meal_salmon_quinoa` | dinner | Salmón al horno con quinoa y espárragos
| `meal_tofu_vegetales` | dinner | Salteado de tofu con vegetales
| `meal_sopa_lentejas` | dinner | Sopa de lentejas con vegetales

## 5. Avatares y branding

No vienen del seed -- son assets de marca fijos, no por-usuario ni por-item.

| que | donde se usa | formato sugerido |
|---|---|---|
| Logo / splash de la app | `app/(onboarding)` launch screen, `app.json` (icon/splash) | PNG con transparencia, cuadrado, 1024x1024px |
| Avatar generico (placeholder de usuario) | `app/(tabs)/home/profile/index.tsx` (sin foto propia) | PNG circular o cuadrado, 256x256px, versiones paleta femenina/masculina/neutra si aplica |
| Ilustraciones del carousel de onboarding | `app/(onboarding)/carousel.tsx` | PNG/SVG, una por paso del carousel (revisar cuantos pasos tiene hoy) |
| Avatares de posts de comunidad (demo) | `demoContent.json` -> `community_posts[].avatar_key`, mostrados en `community/index.tsx` y `post/[postId].tsx` | PNG circular, 128x128px, uno por autor demo |

## Como se cablea

Cuando una imagen exista, agregarla a
`src/assets/images/placeholders/<kind>/<id>.<ext>` y registrar el `require(...)`
en `src/assets/imageMap.ts` bajo el id correspondiente (ver tarea 3 del
backlog). Sin entrada en el mapa, la pantalla sigue mostrando el icono de
Ionicons actual -- agregar imagenes de a poco no rompe nada.
