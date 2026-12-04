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
