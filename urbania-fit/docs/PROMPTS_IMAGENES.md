# Prompts para generar imágenes de la app

Para usar con cualquier generador de imágenes (Midjourney, DALL-E, Ideogram, Flux, etc.).
Los prompts están en inglés porque los generadores responden mejor así; abajo de cada uno hay nota en español de qué produce.

El inventario completo de qué imagen falta para qué pantalla está en `IMAGENES_REQUERIDAS.md`. Una vez generadas, se guardan en `src/assets/images/placeholders/<tipo>/<id>.jpg` y se registran en `src/assets/imageMap.ts`.

## Estilo base (pegar al final de TODOS los prompts)

```
dark moody background, deep navy and charcoal tones, soft dramatic studio lighting, clean minimal composition, professional photography, high detail, no text, no watermark
```

Nota: fondo oscuro azulado coherente con el tema oscuro de la app. Acentos de color según sección (ver cada categoría).

## 1. Ejercicios (215 fotos, 4:3, mínimo 800x600)

Fórmula — reemplazar `[EJERCICIO]` y `[EQUIPO]` por cada fila de IMAGENES_REQUERIDAS.md:

```
athletic person performing [EJERCICIO] with [EQUIPO], side view showing correct form, mid-repetition, modern dark gym interior, subtle teal accent lighting, 4:3 aspect ratio, + estilo base
```

Ejemplos listos:

- Sentadilla con barra:
  ```
  athletic person performing a barbell back squat, side view showing correct form at the bottom position, modern dark gym interior, subtle teal accent lighting, 4:3 aspect ratio, dark moody background, deep navy and charcoal tones, soft dramatic studio lighting, clean minimal composition, professional photography, high detail, no text, no watermark
  ```
- Flexión de brazos estándar (calistenia):
  ```
  athletic person performing a standard push-up on a rubber floor, side view, straight body line, minimalist home workout space with dark walls, warm accent light, 4:3 aspect ratio, + estilo base
  ```
- Adulto mayor (usar para toda la sección adulto mayor — cambia el sujeto):
  ```
  active senior person (60s, healthy, smiling) performing [EJERCICIO] at home with a sturdy chair, bright safe living room, encouraging warm tone, 4:3 aspect ratio, soft natural lighting, clean minimal composition, professional photography, no text, no watermark
  ```

Consejo: generá por bloques musculares (todas las de cuádriceps juntas, etc.) manteniendo el mismo prompt de entorno para que la serie sea visualmente consistente.

## 2. Comidas (9 fotos, 4:3 o 1:1, mínimo 800x600)

Fórmula:

```
overhead food photography of [PLATO], served on a dark ceramic plate, dark slate table, fresh ingredients scattered around, soft window light from the left, appetizing, healthy fitness meal, 1:1 aspect ratio, high detail, no text
```

Los 9 platos (ids en IMAGENES_REQUERIDAS.md):
- oatmeal bowl with fresh berries, banana slices and seeds
- scrambled eggs with sliced avocado on whole grain toast
- greek yogurt with homemade granola and honey drizzle
- grilled chicken breast with brown rice and roasted vegetables
- tuna salad with chickpeas, cherry tomatoes and red onion
- lean beef steak with baked sweet potato wedges
- oven-baked salmon fillet with quinoa and asparagus
- tofu stir-fry with colorful vegetables in a dark bowl
- lentil soup with vegetables in a rustic bowl

## 3. Portadas de artículos (8 imágenes, 16:9, mínimo 1200x675)

Fórmula:

```
editorial fitness magazine cover photo about [TEMA], conceptual, cinematic lighting, dark tones with a single vibrant accent color, 16:9 aspect ratio, + estilo base
```

Temas (uno por artículo):
- warm-up routine, athlete stretching at sunrise
- rest between sets, athlete sitting on a bench with a timer
- lifting technique vs heavy weight, focus on perfect barbell grip
- calisthenics progression, silhouette progressing through pull-up stages
- daily protein, arrangement of high-protein foods
- hydration and performance, water bottle with dramatic splash
- sleep and recovery, dark serene bedroom scene
- safe training for seniors, senior stretching with a trainer

## 4. Miniaturas de video (6 imágenes, 16:9)

Misma fórmula que ejercicios pero encuadre más cerrado y espacio para el botón de play:

```
close-up action shot of [EJERCICIO], dynamic angle, slight motion blur on the background, centered subject with breathing room around, 16:9 aspect ratio, + estilo base
```

Videos: técnica de sentadilla con barra · press de banca · progresión de dominadas · plancha correcta · peso muerto rumano · movilidad de hombro.

## 5. Branding y avatares

- Logo/ícono de la app (1024x1024, PNG con transparencia):
  ```
  minimal geometric logo mark for an urban fitness app called Urbania Fit, abstract letter U formed by city skyline bars that double as dumbbell plates, flat vector style, two-color: coral pink #DC586D and steel blue #5483B3 on transparent background, centered, no text
  ```
- Ilustraciones del carousel de onboarding (3, formato vertical 9:16):
  ```
  flat vector illustration of a person [ACCION] in a stylized city park at dusk, dark navy background, coral and light blue accents, modern minimal style, 9:16, no text
  ```
  Acciones: "starting a workout, tying shoes" · "training with dumbbells, confident" · "celebrating progress, arms raised".
- Avatar genérico de usuario (256x256):
  ```
  minimal flat vector avatar placeholder, neutral person silhouette bust, dark navy circle background, single light outline, no facial features, no text
  ```
- Avatares demo de comunidad (5, 128x128): mismo prompt del avatar cambiando el color del círculo (coral, azul, verde salvia, ámbar, violeta).

## Paletas de referencia (para pedir acentos de color)

- Femenina: primary `#DC586D` (coral) · highlight `#FFBB94` (durazno)
- Masculina: primary `#5483B3` (azul acero) · highlight `#C1E8FF` (celeste)
- Neutral oscura (launch/onboarding/auth): navy oscuro + gris carbón

Las fotos de ejercicios/comidas/artículos son neutras (sirven para ambos géneros); el color de la app lo pone la UI alrededor. Solo el branding usa las paletas explícitamente.
