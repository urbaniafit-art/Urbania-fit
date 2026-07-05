# BACKLOG DISEÑO — implementar mockups (Fase 10)

Fuente: `Urbania Fit - Mockups (standalone).html` (raíz) — 44 pantallas iOS premium modo oscuro 393x852 + variantes AM/FEM + estados + hoja de tokens.
El HTML interno decodificado (los mockups reales) se extrae con el script de abajo si hace falta re-consultarlo:

```python
import re, io, json
content = io.open("Urbania Fit - Mockups (standalone).html", encoding="utf-8").read()
inner = json.loads(re.findall(r'<script[^>]*>(.*?)</script>', content, re.S)[3])
# inner = HTML con las 57 pantallas; cada una: <!-- NN · NOMBRE --> + data-screen-label="NN Nombre"
```

Mismo protocolo que BACKLOG.md: una tarea por iteración → verificar (`npx tsc --noEmit` + `npm test` desde `urbania-fit/`) → commit → marcar `[x]`. `expo export --platform android` solo en la tarea de cierre. Reglas duras de CLAUDE.md siguen vigentes.

## Hoja de tokens del diseño (referencia rápida)

- NEUTRAL (onboarding/auth): bg `#0D0D0D` · surface `#1A1A1A` · card `#232323` · primary `#E8E8E8` · highlight `#C9A227` (dorado) · border `#2E2E2E` · text2 `#A0A0A0` · text3 `#6B6B6B`
- MASCULINA: bg `#021024` · surface `#071A33` · card `#0A2340` · primary `#5483B3` · primaryDark `#052659` · highlight `#C1E8FF` · accent `#7DA0CA` · text2 `#9FB8CE` · text3 `#5A7590` · border `#052659`
- FEMENINA: bg `#1A0F16` · surface `#241019` · card `#2E1721` · primary `#DC586D` · primaryDark `#A33757` · highlight `#FFBB94` · accent `#FB9590` · text2 `#D9B8C2` · text3 `#8C6B75` · border `#4C1D3D`
- Comunes: success `#3DD68C` · danger `#E5484D`
- Tipos (SF Pro/system, tamaño/peso): largeTitle 34/700 · title1 30/700 · title2 24/700 · headline 17/600 · body 17/400 · subhead 14-15/400 · footnote 13/400 · numXL 120/800 (reps player) · numTimer 72/800 (countdown)
- Espaciado escala 4pt: 4·8·12·16·20·24·32 · margen horizontal pantalla 20
- Radios: pill 999 · control 14-16 · card 18-20 · héroe 24 · sheet 28
- Alturas: botón primario 56-60 · secundario 48 · chip 40-44 · campo 52-56 · tab bar ~84 · target mínimo 44x44
- Gradiente CTA: primary → primaryDark a 135°
- Adulto mayor: tipografía +2-4pt por rol, botón primario 72-84, margen 22-24 (variante futura, no bloquea)

## Tareas

- [x] **1. Theme base: paletas + tokens** — las paletas ya coincidian 1:1 con la hoja de tokens (mismo origen); se actualizo tokens.ts: tipografia (h1 34/700, h2 24/700, h3 17/600, body 17, + title1/numXL/numTimer nuevos), radios (md 14, lg 18, + sheet 28) y spacing.page 20. — actualizar `src/theme/palettes.ts` (neutral/masculina/femenina con los valores de arriba, agregando claves nuevas que falten: `primaryDark`, `accent`, `text3`) y `src/theme/tokens.ts` (escala tipográfica, spacing 4pt, radios, alturas). Mantener los nombres de claves existentes que ya usan las pantallas (no romper `palette.textPrimary` etc. — mapear: text2→textSecondary, agregar alias si hace falta). Verificar: tsc + jest.
- [x] **2. Componentes UI base** — Button primario h56 con LinearGradient primary->primaryDark 135deg (secundario/ghost h48), TextField minHeight 52, ToggleChip minHeight 40, ScreenContainer paddingHorizontal spacing.page (20). Card/Pill/ProgressBar ya toman los radios/alturas nuevos via tokens, sin cambio propio. — `Button` (h56 primario con gradiente primary→primaryDark 135° vía expo-linear-gradient si ya está en deps, sino color sólido primaryDark; secundario h48; pill radius), `Card` (radius 18-20, bg card), `TextField` (h52-56), `Pill`/`ToggleChip` (h40-44, radius 999), `ProgressBar`, `ScreenContainer` (padding horizontal 20, bg del theme). Comparar contra mockups 01-05 y 19. Verificar: tsc + jest.
- [x] **3. Grupo A/B: onboarding + auth (mockups 01-06)** — BackButton nuevo (circulo 44 con chevron-back), login/sign-up/forgot-password/set-password/fingerprint restilados con headers y campos del mockup (h56, radius16); carousel restilado (badge dorado, dots grandes/chicos, skip pill) manteniendo sus 4 slides. loginSubtitle/signUpSubtitle nuevos en es.ts. — bienvenida, login, crear cuenta, recuperar, nueva contraseña, huella. Paleta neutral con highlight dorado. Verificar: tsc + jest.
- [x] **4. Grupo C: setup wizard (mockups 07-18)** — SetupStepLayout: BackButton + barra de progreso 6px + contador N/12 + titulo con typography.title1 (30/700). SelectableCard: radius22, borde 2px primary si seleccionado, circulo de icono 56, check circular 30. step={N} agregado a los 12 pasos; gender.tsx con iconos male/female. — 12 pasos; layout de pregunta title1 30/700, cards seleccionables, barra de progreso. Verificar: tsc + jest.
- [x] **5. Grupo D: núcleo (mockups 19-27)** — El más grande, partido en 5a/5b/5c (ver sub-items).
  - [x] 5a (19-20): Home restilado (greeting, avatares circulares 48 buscar/perfil, card de ciclo, hero gradiente primary->primaryDark con boton Empezar highlight, grid Explorar); Rutina del dia restilado (header centrado, cards de ejercicio con sets/reps de periodizationRow, bi-serie/super-serie con badge + A1/A2).
  - [x] 5b (21a-c + 22): PlayerHeader compartido (close+progreso+label), WarmupView (circulo icono + pasos numerados), SetView (numXL 120 para target reps, boton gradiente Serie completada, pills Sustituir/Saltar), RestingView (countdown circular SVG con numTimer 72, card Siguiente), modal variantes restilado (bottom sheet, subtitulo de equipamiento real, Falta: X en rojo si no disponible). Verificado con expo export.
  - [x] 5c (23-27): resumen (circulo check verde, stats 3-col, checkbox fácil, card subir de nivel con gradiente), ficha ejercicio (header con favorito, chips musculo/patron/equipo, pasos numerados), progreso (stats 30/800, historial con icono), favoritos (tabs pill, filas con imagen/estrella), soporte (FAQ acordeon, card contacto gradiente).
- [x] **6. Grupo E: contenido (mockups 28-40)** — headers BackButton+titulo centrado en las 13 pantallas; nutricion (segmented control 3 tabs, cards con foto top); videos (miniatura 16:9 con play overlay + duracion); comunidad (avatares iniciales, cards de post); retos (hero gradiente + filas); articulos (foto 88x88 + chevron); busqueda (input con borde highlight, tabs pill); rutinas explorar (card activa con borde+badges) y crear rutina (trigger de busqueda, filas sets x reps). Verificado con expo export.
- [x] **7. Grupo F: perfil (mockups 41-44)** — perfil (avatar 104, filas con icono/chevron/divisor), editar (fila edad/peso/estatura de 3 columnas), configuracion (switch con trackColor, botones -/+ circulares 56 para hora del recordatorio), notificaciones (borde+punto highlight para no leidas). Verificado con tsc+jest.
- [x] **8. Estados (EST-A/B/C)** — ErrorState restilado (circulo danger + boton gradiente Reintentar) se propaga solo a las ~10 pantallas que ya lo usan. EmptyState nuevo (icono + titulo + cuerpo + accion opcional) cableado en Favoritos (tab ejercicios, igual al mockup). Skeleton de carga (EST-A) NO implementado: requeriria placeholders shimmer en cada lista, fuera de proporcion para esta fase — loading sigue usando ActivityIndicator.
- [ ] **9. Cierre** — `expo-doctor` + `expo export --platform android` + probar en web (`npx expo start --web`) + actualizar CLAUDE.md (sección Fase 10 + fila registro). Variantes AM/FEM de mockups son referencia de theming (ya cubierto por ThemeProvider por género); la variante tipográfica AM queda anotada como pendiente futuro, no bloquea.

## Notas

- Los mockups usan paleta masculina como principal en grupos C-F; la femenina es la misma estructura con su paleta — el ThemeProvider ya resuelve esto, NO duplicar pantallas.
- Pantalla por pantalla: consultar el mockup correspondiente en el HTML decodificado (buscar `data-screen-label="NN ..."`) antes de tocar la pantalla real.
- No tocar lógica (hooks/stores/engine/repos): esta fase es solo presentación.
