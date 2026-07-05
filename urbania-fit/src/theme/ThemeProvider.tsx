import React, { createContext, useContext, useMemo } from 'react';

import { Gender, Palette, paletteForGender } from './palettes';
import { elevation, radii, spacing, typography } from './tokens';

interface ThemeContextValue {
  palette: Palette;
  spacing: typeof spacing;
  radii: typeof radii;
  typography: typeof typography;
  elevation: typeof elevation;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

/**
 * Deriva la paleta de `gender`. Pasar `null`/`undefined` (o no envolver en un
 * ThemeProvider anidado) da la paleta neutral — usada en (onboarding) y (auth).
 * El layout raíz envuelve todo con el género real leído del perfil; los grupos
 * de rutas pre-género anidan otro ThemeProvider con gender={null} para forzar
 * neutral en ese subárbol, sin llamadas imperativas.
 */
export function ThemeProvider({
  children,
  gender = null,
}: {
  children: React.ReactNode;
  gender?: Gender | null;
}) {
  const palette = paletteForGender(gender);

  const value = useMemo<ThemeContextValue>(
    () => ({ palette, spacing, radii, typography, elevation }),
    [palette]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme debe usarse dentro de ThemeProvider');
  return ctx;
}
