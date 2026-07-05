# URBANIA FIT — Prompt para Claude Design (44 pantallas)

## 1. Rol y encargo

Eres un diseñador de producto senior especializado en apps móviles de fitness y salud. Diseña la interfaz completa de URBANIA FIT, una app de entrenamiento personalizado (React Native + Expo, Android e iOS) con estética iOS-first premium. Quiero mockups de alta fidelidad en lienzo iPhone 393×852 (iPhone 15/16 Pro), listos para traducir a código.

Premium significa claridad, espacio y jerarquía, no ornamento. Regla de oro: una sola acción principal por pantalla. La prioridad número uno es que cualquier persona entienda cada pantalla a la primera, incluidos adultos mayores sin experiencia con tecnología.

Toda la interfaz en español. Las instrucciones de ejercicios usan trato "usted"; el resto de la app puede usar "tú" cercano y respetuoso.

## 2. Público

- Mujeres y hombres adultos que entrenan en gimnasio o con calistenia.
- Adultos mayores que entrenan en casa: es un modo de entrenamiento propio de la app con pantallas dedicadas, no un caso borde.

## 3. Sistema de diseño

### Paletas (fijas, no inventar otras; toda la app es modo oscuro)

La paleta se activa según el género elegido en el asistente de configuración. Las pantallas previas (onboarding, login, registro) usan la neutral.

- **Neutral oscura** (onboarding/auth): fondo #0D0D0D, superficie #1A1A1A, cards #232323, primario #E8E8E8 (con texto #0D0D0D encima), highlight dorado #C9A227, texto #FFFFFF / secundario #A0A0A0 / atenuado #6B6B6B, borde #2E2E2E.
- **Femenina**: fondo #1A0F16, superficie #241019, cards #2E1721, primario #DC586D, primario oscuro #A33757, highlight #FFBB94, acento #FB9590, texto #FFFFFF / #D9B8C2 / #8C6B75, borde #4C1D3D.
- **Masculina**: fondo #021024, superficie #071A33, cards #0A2340, primario #5483B3, primario oscuro #052659, highlight #C1E8FF, acento #7DA0CA, texto #FFFFFF / #9FB8CE / #5A7590, borde #052659.
- **Comunes**: éxito #3DD68C, peligro/error #E5484D.

### Estética

- Cards con esquinas muy redondeadas (16–24 pt, curvas continuas estilo squircle iOS), sombras suaves, superficies limpias.
- Gradientes sutiles solo en héroes y CTAs primarios (primario → primario oscuro); nunca texto de bajo contraste sobre gradiente.
- Iconografía consistente (familia Ionicons); todo icono interactivo lleva etiqueta de texto visible.
- Números protagonistas en el entrenamiento: timer de descanso y contador de series enormes.
- Espaciado generoso; prohibidas las pantallas densas.

### Componentes base (usar en todas las pantallas, mantener consistencia)

Botón (primario / secundario / fantasma), Card, Pill (chip de dato), ProgressBar, campo de texto con etiqueta, SelectableCard (selección única con check visible), ToggleChip (multi-selección y filtros), ErrorState (icono + mensaje + botón Reintentar).

## 4. Especificaciones iPhone (estilo premium iOS)

- Lienzo base 393×852 pt; el layout debe tolerar iPhone SE (375×667) y Pro Max (430×932).
- Safe areas siempre: Dynamic Island arriba, home indicator abajo (34 pt); tab bar sobre el home indicator; nada pegado a los bordes físicos.
- Tipografía estilo SF Pro: Large Title 34 pt en pantallas raíz que colapsa a título centrado 17 pt al hacer scroll; Body 17 pt; Footnote 13 pt para metadatos.
- Materiales iOS: tab bar y headers con translucidez/blur (frosted glass) sobre los fondos oscuros; separadores hairline.
- Modales tipo sheet con grabber (barrita de arrastre superior) para selecciones contextuales; alerts de confirmación estilo iOS.
- Switches estilo iOS, pull-to-refresh en listas.
- Targets táctiles mínimo 44×44 pt (usar 48 cuando se pueda); indicar haptic feedback en acciones clave (serie completada, fin de descanso).

## 5. Accesibilidad obligatoria (WCAG 2.2 AA, foco en adultos mayores)

- Contraste de texto ≥ 4.5:1 (≥ 3:1 para texto grande y componentes de UI).
- Botones principales de ancho completo y ≥ 56 pt de alto en flujos críticos.
- El layout debe tolerar +30 % de tamaño de fuente del sistema sin romper ni truncar.
- Nunca comunicar estado solo con color: seleccionado = borde + check; error = icono + texto.
- Ningún gesto oculto (swipe para borrar, long-press) como única vía: siempre botón visible equivalente.
- Navegación lineal: header con flecha atrás + título en toda pantalla secundaria; tab bar con icono + etiqueta de texto siempre visibles.
- Lenguaje claro sin jerga fitness ("Empezar entrenamiento", no "Iniciar sesión de hipertrofia").
- Timer de descanso: número ≥ 64 pt, botones Pausar y Saltar descanso grandes y bien separados entre sí.
- Confirmación explícita antes de acciones destructivas o que reinician progreso (activar otra rutina, eliminar rutina propia, cerrar sesión).
- Toda pantalla con datos: diseñar estados de carga (skeleton), vacío (mensaje + qué hacer) y error (ErrorState con Reintentar).
- Animaciones discretas, respetando "reducir movimiento".
- VARIANTE ADULTO MAYOR: para Inicio, Rutina del día, Player de sesión y Resumen, entregar además una variante con tipografía y botones un escalón más grandes y menos elementos por pantalla (solo lo esencial: qué hago ahora y qué toco).

## 6. Arquitectura de navegación

Onboarding → Autenticación → Asistente de configuración (12 pasos) → App principal con 4 pestañas: Inicio, Progreso, Favoritos, Soporte. Nutrición, videos, comunidad, artículos, rutinas, búsqueda y perfil cuelgan de Inicio.

## 7. Pantallas (44)

### A. Onboarding — paleta neutral (1)

1. **Carrusel de bienvenida**: 4 slides a pantalla completa (título + texto), dots de posición (el activo alargado en dorado #C9A227), botón Continuar / Comenzar en el último, enlace Saltar. Fondo con espacio para ilustración o foto fitness con overlay oscuro.

### B. Autenticación — paleta neutral (5)

2. **Iniciar sesión**: email + contraseña, botón primario grande, enlaces "¿Olvidaste tu contraseña?" y "Crear cuenta".
3. **Crear cuenta**: nombre, email, contraseña; CTA primario; enlace a iniciar sesión.
4. **Recuperar contraseña**: campo de email + botón continuar, texto explicativo breve.
5. **Nueva contraseña**: dos campos (nueva y confirmar), errores inline en #E5484D con icono.
6. **Huella digital (opt-in)**: pantalla centrada con icono grande, título, texto explicativo, botón "Activar huella" y botón fantasma "Ahora no".

### C. Asistente de configuración — 12 pasos (paleta neutral hasta elegir género; desde ahí, femenina o masculina en vivo)

Layout común: barra de progreso arriba, pregunta grande como título, opciones como cards seleccionables, botón Continuar fijo abajo, flecha atrás.

7. **Género**: dos SelectableCard grandes; al elegir, toda la app cambia de paleta (mostrar ese efecto).
8. **Edad**, 9. **Peso**, 10. **Estatura**: input numérico gigante centrado con unidad (años, kg, cm), teclado numérico.
11. **Objetivo**: cards con icono + título + descripción corta (perder peso, ganar músculo, mantenerse...).
12. **Nivel de actividad**: cards descriptivas (de sedentario a muy activo).
13. **Tipo de entrenamiento**: gimnasio, calistenia (sub-selección: piso / barras), adulto mayor (sub-selección: en casa / en gimnasio; "en gimnasio" visible pero deshabilitado con badge "Próximamente").
14. **Días por semana**: opciones según el tipo elegido (p. ej. 2 / 3 / 5), cards grandes.
15. **Nivel**: 1, 2 o 3 con descripción de cada uno (solo aparece en tipos con niveles).
16. **Equipamiento**: multi-selección con ToggleChips agrupados por categoría, contador de seleccionados.
17. **Lesiones**: pregunta + campo opcional + disclaimer médico en card diferenciada.
18. **Completar perfil**: resumen de lo elegido en cards editables + botón Finalizar.

### D. Núcleo de entrenamiento y pestañas (9)

19. **Inicio (Home)**: header con saludo + nombre e iconos de búsqueda y perfil; card destacada del ciclo (Semana X de 4 + foco de la semana, ProgressBar); card grande "Tu próximo entrenamiento" (día, tipo, CTA Empezar); grid 2×3 de accesos rápidos con icono + etiqueta (Nutrición, Videos, Comunidad, Artículos, Rutinas, Buscar).
20. **Rutina del día**: lista de ejercicios en cards (nombre, series × reps, descanso); las bi-series/superseries agrupadas visualmente en una card unificada con conector; nombre tocable → ficha; CTA fijo abajo "Empezar entrenamiento".
21. **Player de sesión** (la pantalla más importante; 3 estados):
    - Calentamiento: instrucciones + botón Listo.
    - Serie activa: nombre del ejercicio, "Serie 2 de 4", reps objetivo en número gigante, botón enorme "Serie completada"; acciones secundarias discretas: Sustituir ejercicio, Saltar ejercicio; barra de progreso de la sesión arriba.
    - Descanso: countdown gigante (≥ 64 pt) con anillo de progreso, botones Pausar/Reanudar y Saltar descanso; muestra el próximo ejercicio.
    En superseries indicar el intercalado (A1 → B1 → descanso → A2...); en modo circuito mostrar "Ronda 2 de 4".
22. **Modal de sustitución** (sheet con grabber): lista de variantes válidas con su equipamiento; las no realizables visibles pero deshabilitadas con motivo ("Falta: banco"); microcopy "El cambio aplica solo a esta sesión".
23. **Resumen de sesión**: celebración sobria (check grande en #3DD68C), stats (duración, ejercicios, series), checkbox grande "Me resultó fácil", card condicional "¿Subir de nivel?" con Aceptar / Mantener nivel.
24. **Ficha de ejercicio**: media 16:9 placeholder arriba, nombre, chips (músculo, patrón, equipamiento), instrucciones numeradas en trato "usted", estrella de favorito en el header.
25. **Progreso (pestaña)**: cards de stats (entrenamientos totales, minutos), gráfico de barras de sesiones por semana, historial en lista (fecha, rutina, duración).
26. **Favoritos (pestaña)**: 3 sub-pestañas con chips (Ejercicios, Videos, Artículos); listas con miniatura + título; estado vacío amable por pestaña.
27. **Soporte (pestaña)**: FAQs en acordeones + card de contacto.

### E. Contenido (13)

28. **Nutrición (lista)**: toggle Desayuno / Almuerzo / Cena, cards de comidas con foto placeholder + nombre.
29. **Nutrición (detalle)**: imagen, ingredientes en lista, preparación en pasos numerados.
30. **Videos (lista)**: cards con miniatura 16:9 placeholder (icono play) + título + duración.
31. **Video (detalle)**: reproductor placeholder 16:9, título, descripción, favorito.
32. **Comunidad (foro)**: lista de posts (avatar, autor, fecha, extracto, nº de comentarios).
33. **Post (detalle)**: post completo + lista de comentarios.
34. **Retos**: cards de desafíos (nombre, duración, estado).
35. **Reto (detalle)**: descripción completa + estado de participación.
36. **Artículos (lista)**: cards con miniatura + título + tiempo de lectura.
37. **Artículo (detalle)**: lectura cómoda (tipografía generosa, interlineado amplio), favorito.
38. **Búsqueda**: campo grande arriba, chips Todo / Ejercicios / Nutrición, resultados en lista con miniatura.
39. **Rutinas (explorar)**: cards de plantillas filtradas al perfil del usuario, badge de nivel, botón "Activar" con alert de confirmación ("Se reiniciará tu semana de entrenamiento").
40. **Crear mi rutina**: campo nombre, buscador de ejercicios inline con resultados seleccionables, lista de elegidos con sets × reps editables, botón Guardar; debajo, sección "Mis rutinas" con eliminar (confirmación).

### F. Perfil y sistema (4)

41. **Perfil**: avatar placeholder grande, nombre + email, lista de accesos (Editar perfil, Configuración, Notificaciones) con chevron, botón Cerrar sesión en rojo con confirmación.
42. **Editar perfil**: nombre, edad, peso, estatura, objetivo y nivel de actividad reutilizando las mismas cards del asistente.
43. **Configuración**: card de recordatorio diario (switch iOS + selector de hora con botones + / − grandes), card de cambio de contraseña (3 campos + botón).
44. **Centro de notificaciones**: lista con no leídas destacadas (punto de color + fondo sutil), acción "Marcar todas como leídas".

## 8. Entregables

1. Mockups de las 44 pantallas en lienzo iPhone 393×852 con safe areas y Dynamic Island visibles.
2. Pantallas post-configuración (grupos C-F) en las variantes femenina y masculina (o una sola vez + tabla de tokens intercambiables).
3. Variante "adulto mayor" de: Inicio, Rutina del día, Player (3 estados) y Resumen.
4. Estados de carga, vacío y error para las pantallas de lista (nutrición, videos, comunidad, artículos, favoritos, historial).
5. Hoja de tokens final: colores, escala tipográfica, espaciados, radios y alturas de componentes, traducible directo a React Native.

Empieza por el Grupo D (núcleo de entrenamiento), que es el corazón de la app, y sigue con C, A/B, E y F.
