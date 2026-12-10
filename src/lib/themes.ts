import type { AppearanceSettings, ThemeId } from '../types';

export interface ThemePreset {
  id: ThemeId;
  name: string;
  modeLabel: 'Gelap' | 'Cerah' | 'Monokrom';
  styleCategory: string;
  fontLabel: string;
  shapeLabel: string;
  description: string;
  preview: {
    fontFamily: string;
    cardRadius: string;
    btnRadius: string;
    borderWidth: string;
  };
  swatches: {
    bg: string;
    surface: string;
    accent: string;
    accentInk: string;
    ink: string;
    line: string;
  };
}

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: 'sama-digi-navy',
    name: 'SAMA DIGI Navy',
    modeLabel: 'Gelap',
    styleCategory: 'Modern Studio',
    fontLabel: 'Bricolage + Jakarta',
    shapeLabel: 'Sudut Rapi (12px)',
    description:
      'Identitas resmi SAMA DIGI: hitam matte, dark navy, putih bersih, dan aksen neon blue.',
    preview: {
      fontFamily: "'Bricolage Grotesque', sans-serif",
      cardRadius: '12px',
      btnRadius: '6px',
      borderWidth: '1px',
    },
    swatches: {
      bg: '#060911',
      surface: '#0D1528',
      accent: '#19B5FE',
      accentInk: '#060911',
      ink: '#F4F7FB',
      line: '#1D2A44',
    },
  },
  {
    id: 'daylight-paper',
    name: 'Daylight Paper',
    modeLabel: 'Cerah',
    styleCategory: 'Editorial',
    fontLabel: 'Fraunces Serif + Jakarta',
    shapeLabel: 'Sudut Ringkas (8px)',
    description:
      'Tema cerah bergaya publikasi editorial dengan judul serif elegan, kertas putih bersih, dan biru kobalt.',
    preview: {
      fontFamily: "'Fraunces', Georgia, serif",
      cardRadius: '8px',
      btnRadius: '6px',
      borderWidth: '1px',
    },
    swatches: {
      bg: '#F7F8FA',
      surface: '#FFFFFF',
      accent: '#0052CC',
      accentInk: '#FFFFFF',
      ink: '#0B132B',
      line: '#D6DDE8',
    },
  },
  {
    id: 'monochrome-studio',
    name: 'Monochrome Studio',
    modeLabel: 'Monokrom',
    styleCategory: 'Swiss Architectural',
    fontLabel: 'Bricolage + Plex Mono',
    shapeLabel: 'Sudut Tajam (2px)',
    description:
      'Hitam obsidian dan putih tegas bergaya arsitektural Swiss dengan sudut kotak tajam dan border tegas.',
    preview: {
      fontFamily: "'Bricolage Grotesque', sans-serif",
      cardRadius: '2px',
      btnRadius: '2px',
      borderWidth: '1.5px',
    },
    swatches: {
      bg: '#0A0A0A',
      surface: '#151515',
      accent: '#FFFFFF',
      accentInk: '#0A0A0A',
      ink: '#FAFAFA',
      line: '#3A3A3A',
    },
  },
  {
    id: 'warm-sand',
    name: 'Editorial Sand',
    modeLabel: 'Cerah',
    styleCategory: 'Warm Organic',
    fontLabel: 'Fraunces Serif + Jakarta',
    shapeLabel: 'Sudut Lembut (18px)',
    description:
      'Tema cerah hangat bernuansa linen dan gading dengan sudut kartu membulat lembut dan aksen terakota.',
    preview: {
      fontFamily: "'Fraunces', Georgia, serif",
      cardRadius: '18px',
      btnRadius: '12px',
      borderWidth: '1px',
    },
    swatches: {
      bg: '#F6F3EC',
      surface: '#FFFDF9',
      accent: '#9A3412',
      accentInk: '#FFFDF9',
      ink: '#181411',
      line: '#DFD7C8',
    },
  },
  {
    id: 'forest-slate',
    name: 'Forest Slate',
    modeLabel: 'Gelap',
    styleCategory: 'Calm Focus',
    fontLabel: 'Plus Jakarta Sans',
    shapeLabel: 'Sudut Medium (14px)',
    description:
      'Tema gelap pinus-zamrud yang tenang dengan tipografi bersih untuk fokus menonton video dan membaca lama.',
    preview: {
      fontFamily: "'Plus Jakarta Sans', sans-serif",
      cardRadius: '14px',
      btnRadius: '8px',
      borderWidth: '1px',
    },
    swatches: {
      bg: '#07110E',
      surface: '#0F1F1A',
      accent: '#34D399',
      accentInk: '#07110E',
      ink: '#F2F7F5',
      line: '#213B32',
    },
  },
  {
    id: 'royal-ink',
    name: 'Royal Ink',
    modeLabel: 'Cerah',
    styleCategory: 'Classic Academy',
    fontLabel: 'Fraunces Serif + Jakarta',
    shapeLabel: 'Sudut Klasik (6px)',
    description:
      'Gaya akademi klasik dengan latar putih hangat, judul serif tegas, dan aksen crimson burgundy pekat.',
    preview: {
      fontFamily: "'Fraunces', Georgia, serif",
      cardRadius: '6px',
      btnRadius: '4px',
      borderWidth: '1px',
    },
    swatches: {
      bg: '#FAF9F7',
      surface: '#FFFFFF',
      accent: '#881337',
      accentInk: '#FFFFFF',
      ink: '#111827',
      line: '#E2DDD5',
    },
  },
  {
    id: 'carbon-amber',
    name: 'Carbon Amber',
    modeLabel: 'Gelap',
    styleCategory: 'Industrial Studio',
    fontLabel: 'Bricolage + Jakarta',
    shapeLabel: 'Sudut Presisi (6px)',
    description:
      'Hitam karbon hangat dan arang dengan aksen amber emas bergaya studio kreatif dan produksi modern.',
    preview: {
      fontFamily: "'Bricolage Grotesque', sans-serif",
      cardRadius: '6px',
      btnRadius: '4px',
      borderWidth: '1px',
    },
    swatches: {
      bg: '#0C0B0A',
      surface: '#181614',
      accent: '#F59E0B',
      accentInk: '#0C0B0A',
      ink: '#F7F5F0',
      line: '#2E2A26',
    },
  },
];

export const DEFAULT_APPEARANCE: AppearanceSettings = {
  themeId: 'sama-digi-navy',
  logoUrl: '',
  brandName: 'SAMA DIGI',
  spotlightEnabled: true,
};

export function isValidThemeId(id: string): id is ThemeId {
  return THEME_PRESETS.some((t) => t.id === id);
}
