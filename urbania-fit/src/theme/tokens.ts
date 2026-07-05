export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  /** Margen horizontal estándar de pantalla según hoja de tokens del diseño. */
  page: 20,
  xl: 24,
  xxl: 32,
} as const;

export const radii = {
  sm: 8,
  /** Controles (botones secundarios, campos): 14-16 en la hoja de tokens. */
  md: 14,
  /** Cards: 18-20 en la hoja de tokens. */
  lg: 18,
  /** Cards héroe. */
  xl: 24,
  /** Sheets/modales. */
  sheet: 28,
  pill: 999,
} as const;

/**
 * Escala tipográfica de la hoja de tokens del diseño (SF Pro / system):
 * largeTitle 34/700 · title1 30/700 · title2 24/700 · headline 17/600 ·
 * body 17/400 · subhead 14/400 · footnote 13/400 · numXL 120/800 · numTimer 72/800.
 * Se mantienen los nombres de claves ya usados por las pantallas.
 */
export const typography = {
  /** largeTitle — raíz de pestaña. */
  h1: { fontSize: 34, fontWeight: '700' as const, lineHeight: 41 },
  /** title2 — título de card héroe / secciones. */
  h2: { fontSize: 24, fontWeight: '700' as const, lineHeight: 30 },
  /** headline — nav y nombres. */
  h3: { fontSize: 17, fontWeight: '600' as const, lineHeight: 22 },
  /** title1 — pregunta del asistente de configuración. */
  title1: { fontSize: 30, fontWeight: '700' as const, lineHeight: 36 },
  body: { fontSize: 17, fontWeight: '400' as const, lineHeight: 24 },
  bodyStrong: { fontSize: 17, fontWeight: '600' as const, lineHeight: 24 },
  /** subhead — metadatos de card. */
  caption: { fontSize: 14, fontWeight: '400' as const, lineHeight: 19 },
  /** footnote/etiquetas. */
  label: { fontSize: 13, fontWeight: '600' as const, lineHeight: 17 },
  /** Reps en el player. */
  numXL: { fontSize: 120, fontWeight: '800' as const, lineHeight: 124 },
  /** Countdown de descanso. */
  numTimer: { fontSize: 72, fontWeight: '800' as const, lineHeight: 78 },
} as const;

export const elevation = {
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  none: {
    shadowColor: 'transparent',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },
} as const;
