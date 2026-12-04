export const colors = {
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
  arcadeLilac: '#8174EA',
  arcadeCoral: '#F48C96',
  arcadePink: '#FFE2EB',
  arcadeShadow: '#D6CAF4',
  arcadeScrim: 'rgba(23, 14, 51, 0.78)',
} as const;

/**
 * Item rarity hues. Each tier has its own hue so the five tiers stay apart at a glance,
 * and every tier is still named in text so colour is never the only signal.
 * `glow` is the same hue at low opacity for tinted backgrounds and light bursts.
 */
export const rarityColors = {
  common: { base: colors.muted, glow: 'rgba(96, 81, 116, 0.12)' },
  uncommon: { base: colors.sage, glow: 'rgba(18, 102, 71, 0.12)' },
  rare: { base: '#344CBB', glow: 'rgba(52, 76, 187, 0.12)' },
  epic: { base: '#8A359B', glow: 'rgba(138, 53, 155, 0.12)' },
  legendary: { base: '#986000', glow: 'rgba(152, 96, 0, 0.14)' },
} as const;

/** Streak flame states: lit, guttering before midnight, and gone out. */
export const streakColors = {
  lit: '#A63557',
  litGlow: 'rgba(244, 140, 150, 0.26)',
  risk: '#A4441A',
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
  xs: 4,
  sm: 6,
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
