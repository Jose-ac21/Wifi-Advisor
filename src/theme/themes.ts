import type { RecommendationBadge } from '../types';

export type ThemeId = 'claro' | 'oscuro' | 'starwars';

export interface AppTheme {
  id: ThemeId;
  name: string;
  description: string;
  dark: boolean;
  colors: {
    bg: string;
    card: string;
    text: string;
    muted: string;
    border: string;
    primary: string;
    primarySoft: string;
    onPrimary: string;
    title: string;
    track: string;
    segmentBg: string;
    segmentActive: string;
    green: string;
    amber: string;
    red: string;
    gray: string;
    bestBg: string;
    bestText: string;
    bestSub: string;
    grid: string;
  };
  badge: Record<RecommendationBadge, string>;
  /** Barras de la gráfica con estilo de sable de luz */
  saberBars: boolean;
  /** Fondo con estrellas */
  starfield: boolean;
  /** Título en mayúsculas espaciadas */
  titleUppercase: boolean;
  copy: {
    subtitle: string;
    bestLabel: string;
    scanning: string;
    chartTitle: string;
  };
}

const lightBadges: Record<RecommendationBadge, string> = {
  Recomendada: '#16A34A',
  'Buena opción': '#2563EB',
  'Opción aceptable': '#0D9488',
  'Riesgo de seguridad': '#D97706',
  'Señal débil': '#9CA3AF',
};

export const THEMES: Record<ThemeId, AppTheme> = {
  claro: {
    id: 'claro',
    name: 'Claro',
    description: 'Limpio y sencillo',
    dark: false,
    colors: {
      bg: '#F4F5F7',
      card: '#FFFFFF',
      text: '#111827',
      muted: '#6B7280',
      border: '#E5E7EB',
      primary: '#2563EB',
      primarySoft: '#EFF6FF',
      onPrimary: '#FFFFFF',
      title: '#111827',
      track: '#F1F2F4',
      segmentBg: '#E5E7EB',
      segmentActive: '#FFFFFF',
      green: '#16A34A',
      amber: '#D97706',
      red: '#DC2626',
      gray: '#9CA3AF',
      bestBg: '#16A34A',
      bestText: '#FFFFFF',
      bestSub: '#DCFCE7',
      grid: '#EEF0F2',
    },
    badge: lightBadges,
    saberBars: false,
    starfield: false,
    titleUppercase: false,
    copy: {
      subtitle: '¿Qué red te conviene probar?',
      bestLabel: 'Te recomendamos probar',
      scanning: 'Buscando redes…',
      chartTitle: 'Comparación',
    },
  },

  oscuro: {
    id: 'oscuro',
    name: 'Oscuro',
    description: 'Cómodo para la vista',
    dark: true,
    colors: {
      bg: '#0B0F14',
      card: '#151B23',
      text: '#E6EDF3',
      muted: '#8B949E',
      border: '#2A323C',
      primary: '#3B82F6',
      primarySoft: '#1B2A44',
      onPrimary: '#FFFFFF',
      title: '#FFFFFF',
      track: '#1F2731',
      segmentBg: '#1F2731',
      segmentActive: '#2D3846',
      green: '#22C55E',
      amber: '#F59E0B',
      red: '#EF4444',
      gray: '#6B7280',
      bestBg: '#14532D',
      bestText: '#FFFFFF',
      bestSub: '#BBF7D0',
      grid: '#1F2731',
    },
    badge: {
      Recomendada: '#22C55E',
      'Buena opción': '#3B82F6',
      'Opción aceptable': '#14B8A6',
      'Riesgo de seguridad': '#F59E0B',
      'Señal débil': '#6B7280',
    },
    saberBars: false,
    starfield: false,
    titleUppercase: false,
    copy: {
      subtitle: '¿Qué red te conviene probar?',
      bestLabel: 'Te recomendamos probar',
      scanning: 'Buscando redes…',
      chartTitle: 'Comparación',
    },
  },

  starwars: {
    id: 'starwars',
    name: 'Star Wars',
    description: 'Galaxia lejana y sables de luz',
    dark: true,
    colors: {
      bg: '#000000',
      card: 'rgba(18, 18, 24, 0.92)',
      text: '#F5F5F5',
      muted: '#9CA3AF',
      border: '#2B2B33',
      primary: '#FFE81F',
      primarySoft: 'rgba(255, 232, 31, 0.12)',
      onPrimary: '#000000',
      title: '#FFE81F',
      track: '#1C1C24',
      segmentBg: '#16161C',
      segmentActive: '#2A2A10',
      green: '#39FF14',
      amber: '#FFB020',
      red: '#FF2D2D',
      gray: '#8A8F98',
      bestBg: '#0D2B12',
      bestText: '#39FF14',
      bestSub: '#C8F7C0',
      grid: '#1A1A22',
    },
    badge: {
      Recomendada: '#39FF14',
      'Buena opción': '#2E9BFF',
      'Opción aceptable': '#B266FF',
      'Riesgo de seguridad': '#FF2D2D',
      'Señal débil': '#8A8F98',
    },
    saberBars: true,
    starfield: true,
    titleUppercase: true,
    copy: {
      subtitle: 'Que la señal te acompañe',
      bestLabel: 'La Fuerza recomienda',
      scanning: 'Escaneando la galaxia…',
      chartTitle: 'Duelo de redes',
    },
  },
};

export const THEME_LIST: AppTheme[] = [THEMES.claro, THEMES.oscuro, THEMES.starwars];
