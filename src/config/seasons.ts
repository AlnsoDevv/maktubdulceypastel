export type SeasonTheme = 'navidad' | 'verano' | 'otono' | 'invierno' | 'primavera';

export interface SeasonPreset {
  id: SeasonTheme;
  label: string;
  eyebrow: string;
  sinceLabel: string;
  accent: string;
  accentSoft: string;
  badgeBg: string;
  particleColor: string;
  particleChars: [string, string];
  showChristmasLights: boolean;
  showHolly: boolean;
  footerTitle: string;
  footerSubtitle: string;
  footerDescription: string;
  footerCta: string;
}

/**
 * Base del sitio: incluye solo la temporada actual (Navidad).
 * Para activar las 4 estaciones extra (Verano, Otoño, Invierno, Primavera),
 * copia extras/temas-estacionales/src encima de src/.
 */
export const SEASON_PRESETS: Partial<Record<SeasonTheme, SeasonPreset>> & {
  navidad: SeasonPreset;
} = {
  navidad: {
    id: 'navidad',
    label: 'Navidad',
    eyebrow: 'ESPECIAL NAVIDAD',
    sinceLabel: 'EDICIÓN NAVIDAD · PEÑALOLÉN',
    accent: '#f4a7b9',
    accentSoft: 'rgba(244, 167, 185, 0.25)',
    badgeBg: '#c62f3a',
    particleColor: 'rgba(255, 255, 255, 0.92)',
    particleChars: ['❄', '•'],
    showChristmasLights: true,
    showHolly: true,
    footerTitle: 'FELIZ NAVIDAD',
    footerSubtitle: 'endulza tu mesa con Maktub',
    footerDescription:
      'Reserva tu torta, tronco navideño o caja de galletas decoradas antes de que se cierren los cupos de diciembre.',
    footerCta: 'ENCARGAR PARA NAVIDAD',
  },
};

export const SEASON_LIST: SeasonPreset[] = [SEASON_PRESETS.navidad];

export function getSeasonPreset(season?: SeasonTheme): SeasonPreset {
  return (season && SEASON_PRESETS[season]) || SEASON_PRESETS.navidad;
}
