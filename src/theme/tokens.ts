export const colors = {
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
} as const;

/**
 * Item rarity hues. Each tier has its own hue so the five tiers stay apart at a glance,
 * and every tier is still named in text so colour is never the only signal.
 * `glow` is the same hue at low opacity for tinted backgrounds and light bursts.
 */
export const rarityColors = {
  common: { base: '#A39A8C', glow: 'rgba(163, 154, 140, 0.14)' },
  uncommon: { base: '#86B07E', glow: 'rgba(134, 176, 126, 0.16)' },
  rare: { base: '#74A3D4', glow: 'rgba(116, 163, 212, 0.18)' },
  epic: { base: '#B48CE0', glow: 'rgba(180, 140, 224, 0.20)' },
  legendary: { base: '#F0B652', glow: 'rgba(240, 182, 82, 0.24)' },
} as const;

/** Streak flame states: lit, guttering before midnight, and gone out. */
export const streakColors = {
  lit: '#F0B652',
  litGlow: 'rgba(240, 182, 82, 0.16)',
  risk: '#E0743A',
  riskGlow: 'rgba(224, 116, 58, 0.16)',
  out: '#6B635A',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export const radius = {
  xs: 8,
  sm: 12,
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
