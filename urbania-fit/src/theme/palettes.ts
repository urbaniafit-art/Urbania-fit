export type Gender = 'femenino' | 'masculino';
export type PaletteId = Gender | 'neutral';

export interface Palette {
  id: PaletteId;
  background: string;
  surface: string;
  surfaceCard: string;
  primary: string;
  primaryDark: string;
  onPrimary: string;
  highlight: string;
  accent: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  border: string;
  success: string;
  danger: string;
  overlay: string;
  tabBarBg: string;
  tabBarActive: string;
  tabBarInactive: string;
}

/** Pantallas previas a elegir género: launch, onboarding, auth. */
export const NEUTRAL_PALETTE: Palette = {
  id: 'neutral',
  background: '#0D0D0D',
  surface: '#1A1A1A',
  surfaceCard: '#232323',
  primary: '#E8E8E8',
  primaryDark: '#B8B8B8',
  onPrimary: '#0D0D0D',
  highlight: '#C9A227',
  accent: '#A0A0A0',
  textPrimary: '#FFFFFF',
  textSecondary: '#A0A0A0',
  textMuted: '#6B6B6B',
  border: '#2E2E2E',
  success: '#3DD68C',
  danger: '#E5484D',
  overlay: 'rgba(0,0,0,0.55)',
  tabBarBg: '#0D0D0D',
  tabBarActive: '#E8E8E8',
  tabBarInactive: '#6B6B6B',
};

/** Paleta femenina (IMAGINES/PALETA DE COLORES/FEMENINO.jpg). */
export const FEMENINO_PALETTE: Palette = {
  id: 'femenino',
  background: '#1A0F16',
  surface: '#241019',
  surfaceCard: '#2E1721',
  primary: '#DC586D',
  primaryDark: '#A33757',
  onPrimary: '#FFFFFF',
  highlight: '#FFBB94',
  accent: '#FB9590',
  textPrimary: '#FFFFFF',
  textSecondary: '#D9B8C2',
  textMuted: '#8C6B75',
  border: '#4C1D3D',
  success: '#3DD68C',
  danger: '#E5484D',
  overlay: 'rgba(20,8,14,0.6)',
  tabBarBg: '#1A0F16',
  tabBarActive: '#DC586D',
  tabBarInactive: '#8C6B75',
};

/** Paleta masculina (IMAGINES/PALETA DE COLORES/MASCULINO.jpg). */
export const MASCULINO_PALETTE: Palette = {
  id: 'masculino',
  background: '#021024',
  surface: '#071A33',
  surfaceCard: '#0A2340',
  primary: '#5483B3',
  primaryDark: '#052659',
  onPrimary: '#FFFFFF',
  highlight: '#C1E8FF',
  accent: '#7DA0CA',
  textPrimary: '#FFFFFF',
  textSecondary: '#9FB8CE',
  textMuted: '#5A7590',
  border: '#052659',
  success: '#3DD68C',
  danger: '#E5484D',
  overlay: 'rgba(2,16,36,0.6)',
  tabBarBg: '#021024',
  tabBarActive: '#5483B3',
  tabBarInactive: '#5A7590',
};

export function paletteForGender(gender: Gender | null | undefined): Palette {
  if (gender === 'femenino') return FEMENINO_PALETTE;
  if (gender === 'masculino') return MASCULINO_PALETTE;
  return NEUTRAL_PALETTE;
}
