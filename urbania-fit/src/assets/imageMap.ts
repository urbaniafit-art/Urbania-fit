import type { ImageSourcePropType } from 'react-native';

export type ImageKind = 'exercise' | 'meal' | 'video' | 'article';

/**
 * Mapa id -> require(...) por tipo de contenido. Arranca vacio: las imagenes
 * reales se agregan de a poco en src/assets/images/placeholders/<kind>/ y se
 * registran aca. Mientras un id no tenga entrada, getImageSource devuelve
 * null y las pantallas mantienen su fallback de icono actual.
 */
const IMAGE_MAP: Record<ImageKind, Record<string, ImageSourcePropType>> = {
  exercise: {},
  meal: {},
  video: {},
  article: {},
};

export function getImageSource(kind: ImageKind, id: string): ImageSourcePropType | null {
  return IMAGE_MAP[kind][id] ?? null;
}
