const arcade = {
  background: '#EFEDFF',
  backgroundRaised: '#E4DFFF',
  surface: '#FFFCFF',
  surfaceMuted: '#EAE4FF',
  line: '#C2B6EB',
  lineStrong: '#9C89D5',
  gold: '#5142B9',
  goldBright: '#37267F',
  goldDeep: '#6554B4',
  ink: '#FFFFFF',
  ivory: '#261949',
  parchment: '#3C2E5B',
  parchmentDim: '#584773',
  muted: '#605174',
  faint: '#665481',
  danger: '#9E304B',
  sage: '#126647',
  track: '#DCD3F7',
  accent: '#8174EA',
  highlight: '#F48C96',
  highlightSurface: '#FFE2EB',
  shadow: '#D6CAF4',
  scrim: 'rgba(23, 14, 51, 0.78)',
} as const;

export type GameColors = { [K in keyof typeof arcade]: string };
export const THEME_IDS = ['classic', 'light', 'arcade'] as const;
export type ThemeId = (typeof THEME_IDS)[number];

export const palettes: Record<ThemeId, GameColors> = {
  classic: {
    background: '#0B0A08',
    backgroundRaised: '#12110E',
    surface: '#191712',
    surfaceMuted: '#14130F',
    line: '#3A3328',
    lineStrong: '#5A4A32',
    gold: '#C4A46A',
    goldBright: '#E8D5A3',
    goldDeep: '#8C6E3A',
    ink: '#14110C',
    ivory: '#F3EBDD',
    parchment: '#E6D5B8',
    parchmentDim: '#B6A48A',
    muted: '#8E8373',
    faint: '#8C8172',
    danger: '#E38C83',
    sage: '#9BB592',
    track: '#2A261F',
    accent: '#C4A46A',
    highlight: '#E8D5A3',
    highlightSurface: '#30241B',
    shadow: 'transparent',
    scrim: 'rgba(6, 5, 4, 0.85)',
  },
  light: {
    background: '#FFFFFF',
    backgroundRaised: '#F7FAFF',
    surface: '#FFFFFF',
    surfaceMuted: '#EDF4FF',
    line: '#D7E1EE',
    lineStrong: '#A4B8D1',
    gold: '#2054CB',
    goldBright: '#153C97',
    goldDeep: '#355DAB',
    ink: '#FFFFFF',
    ivory: '#11294B',
    parchment: '#283E5B',
    parchmentDim: '#4C617D',
    muted: '#586B82',
    faint: '#63758B',
    danger: '#AA3140',
    sage: '#126647',
    track: '#E2EBF6',
    accent: '#2054CB',
    highlight: '#355DAB',
    highlightSurface: '#FFF3DA',
    shadow: 'transparent',
    scrim: 'rgba(8, 25, 52, 0.72)',
  },
  arcade,
};

/** Rarity remains distinct on both dark and light surfaces. */
export const rarityColorsByTheme = {
  classic: {
    common: { base: '#B6A48A', glow: 'rgba(182, 164, 138, 0.14)' },
    uncommon: { base: '#9BB592', glow: 'rgba(155, 181, 146, 0.16)' },
    rare: { base: '#8AB9F0', glow: 'rgba(138, 185, 240, 0.16)' },
    epic: { base: '#CD9FE8', glow: 'rgba(205, 159, 232, 0.18)' },
    legendary: { base: '#F4C570', glow: 'rgba(244, 197, 112, 0.20)' },
  },
  light: {
    common: { base: palettes.light.muted, glow: 'rgba(88, 107, 130, 0.12)' },
    uncommon: { base: palettes.light.sage, glow: 'rgba(18, 102, 71, 0.12)' },
    rare: { base: palettes.light.gold, glow: 'rgba(32, 84, 203, 0.12)' },
    epic: { base: '#743BAD', glow: 'rgba(116, 59, 173, 0.12)' },
    legendary: { base: '#986000', glow: 'rgba(152, 96, 0, 0.14)' },
  },
  arcade: {
    common: { base: arcade.muted, glow: 'rgba(96, 81, 116, 0.12)' },
    uncommon: { base: arcade.sage, glow: 'rgba(18, 102, 71, 0.12)' },
    rare: { base: '#344CBB', glow: 'rgba(52, 76, 187, 0.12)' },
    epic: { base: '#8A359B', glow: 'rgba(138, 53, 155, 0.12)' },
    legendary: { base: '#986000', glow: 'rgba(152, 96, 0, 0.14)' },
  },
} as const;

export function streakTone(id: ThemeId) {
  const disabled = { color: palettes[id].muted, glow: 'transparent' };
  return {
    secured: {
      color: { classic: '#F4C570', light: '#986000', arcade: '#A63557' }[id],
      glow: id === 'arcade' ? 'rgba(244, 140, 150, 0.26)' : 'rgba(240, 182, 82, 0.16)',
    },
    atRisk: {
      color: id === 'classic' ? '#F6AB82' : '#A4441A',
      glow: 'rgba(224, 116, 58, 0.16)',
    },
    broken: disabled,
    idle: disabled,
  };
}

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export const radii = {
  classic: { xs: 2, sm: 4 },
  light: { xs: 8, sm: 12 },
  arcade: { xs: 4, sm: 6 },
} as const;

export const layout = {
  contentMaxWidth: 1120,
  tabletMaxWidth: 960,
  formMaxWidth: 680,
  sidebarWidth: 232,
  screenPadding: spacing.xl,
  tabBarMinHeight: 56,
  touchTarget: 44,
} as const;

/** Short, purposeful motion used by press feedback and notices. */
export const motion = {
  instant: 120,
  fast: 180,
  progress: 420,
  pressScale: 0.985,
  pressOpacity: 0.72,
} as const;
