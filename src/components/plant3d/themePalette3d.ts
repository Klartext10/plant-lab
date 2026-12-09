import type { ThemeMode } from '../../domain/types';

export interface Plant3DThemePalette {
  bgCanvas: string;
  bgSurface1: string;
  bgSurface2: string;
  bgSurface3: string;
  borderSubtle: string;
  borderStrong: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  accentPrimary: string;
  accentHydrogen: string;
  accentSyngas: string;
  accentThermal: string;
  accentCarbon: string;
  accentSabatier: string;
  accentH2o: string;
  accentHeat: string;
  accentDanger: string;
  focusRing: string;
}

const DARK_FALLBACK: Plant3DThemePalette = {
  bgCanvas: '#0b0f14',
  bgSurface1: '#111720',
  bgSurface2: '#18202c',
  bgSurface3: '#1f2937',
  borderSubtle: '#263244',
  borderStrong: '#52657d',
  textPrimary: '#eef3f8',
  textSecondary: '#b4c1d1',
  textMuted: '#8797ab',
  accentPrimary: '#22d3ee',
  accentHydrogen: '#34d399',
  accentSyngas: '#2dd4bf',
  accentThermal: '#f59e0b',
  accentCarbon: '#cbd5e1',
  accentSabatier: '#fb923c',
  accentH2o: '#60a5fa',
  accentHeat: '#fb7185',
  accentDanger: '#f87171',
  focusRing: '#38bdf8',
};

const LIGHT_FALLBACK: Plant3DThemePalette = {
  bgCanvas: '#f3f6f9',
  bgSurface1: '#ffffff',
  bgSurface2: '#eaf0f6',
  bgSurface3: '#dde6ef',
  borderSubtle: '#cbd5e1',
  borderStrong: '#64748b',
  textPrimary: '#0f172a',
  textSecondary: '#334155',
  textMuted: '#475569',
  accentPrimary: '#075985',
  accentHydrogen: '#065f46',
  accentSyngas: '#0f766e',
  accentThermal: '#92400e',
  accentCarbon: '#334155',
  accentSabatier: '#9a3412',
  accentH2o: '#1d4ed8',
  accentHeat: '#be123c',
  accentDanger: '#b91c1c',
  focusRing: '#0369a1',
};

const TOKEN_VAR_NAMES: Record<keyof Plant3DThemePalette, string> = {
  bgCanvas: '--bg-canvas',
  bgSurface1: '--bg-surface-1',
  bgSurface2: '--bg-surface-2',
  bgSurface3: '--bg-surface-3',
  borderSubtle: '--border-subtle',
  borderStrong: '--border-strong',
  textPrimary: '--text-primary',
  textSecondary: '--text-secondary',
  textMuted: '--text-muted',
  accentPrimary: '--accent-primary',
  accentHydrogen: '--accent-hydrogen',
  accentSyngas: '--accent-syngas',
  accentThermal: '--accent-thermal',
  accentCarbon: '--accent-carbon',
  accentSabatier: '--accent-sabatier',
  accentH2o: '--accent-h2o',
  accentHeat: '--accent-heat',
  accentDanger: '--accent-danger',
  focusRing: '--focus-ring',
};

export function resolvePlant3DThemePalette(theme: ThemeMode = 'dark'): Plant3DThemePalette {
  const fallback = theme === 'light' ? LIGHT_FALLBACK : DARK_FALLBACK;

  if (typeof document === 'undefined' || typeof getComputedStyle !== 'function') {
    return { ...fallback };
  }

  const root = document.documentElement;
  const activeDomTheme = root.dataset.theme;
  const domMatchesRequestedTheme =
    activeDomTheme === theme || (!activeDomTheme && theme === 'dark');

  if (!domMatchesRequestedTheme) {
    return { ...fallback };
  }

  const computed = getComputedStyle(root);
  const resolved = { ...fallback };

  (Object.keys(TOKEN_VAR_NAMES) as Array<keyof Plant3DThemePalette>).forEach((key) => {
    const raw = computed.getPropertyValue(TOKEN_VAR_NAMES[key]).trim();
    if (raw.length > 0) {
      resolved[key] = raw;
    }
  });

  return resolved;
}
