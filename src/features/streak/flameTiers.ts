import { STREAK_FLAME_DAYS } from '@/domain/rules';

export type FlameTierId =
  | 'spark'
  | 'kindle'
  | 'flame'
  | 'blaze'
  | 'scarlet'
  | 'rose'
  | 'amethyst'
  | 'sapphire'
  | 'glacier'
  | 'solar'
  | 'phoenix'
  | 'eternal';

export type FlameCrown = 'solar' | 'phoenix' | 'eternal';

/** How one flame rank looks. Purely visual. */
export interface FlameTier {
  id: FlameTierId;
  /** Streak value that reaches this rank. */
  days: number;
  /** Outer flame gradient, bottom to top. */
  outer: readonly string[];
  /** Inner flame gradient, bottom to top. */
  inner: readonly [string, string];
  core: string;
  /** Flame height relative to the art box. */
  scale: number;
  /** Pairs of side flames. */
  tongues: 0 | 1 | 2;
  embers: number;
  /** Rings behind the flame. */
  halo: 0 | 1 | 2;
  /** Light rays turning behind the flame. */
  rays: number;
  wings: boolean;
  stars: boolean;
  crown: FlameCrown | null;
}

type Look = Omit<FlameTier, 'days'>;

const LOOKS: readonly Look[] = [
  { id: 'spark', outer: ['#FF9F1C', '#FFC94A'], inner: ['#FFC94A', '#FFE79A'], core: '#FFF3C4', scale: 0.62, tongues: 0, embers: 0, halo: 0, rays: 0, wings: false, stars: false, crown: null },
  { id: 'kindle', outer: ['#FF7A1A', '#FFB238'], inner: ['#FFB238', '#FFE08A'], core: '#FFEDB0', scale: 0.72, tongues: 0, embers: 0, halo: 0, rays: 0, wings: false, stars: false, crown: null },
  { id: 'flame', outer: ['#FF5714', '#FF9A2E'], inner: ['#FF9A2E', '#FFD36A'], core: '#FFE39A', scale: 0.82, tongues: 1, embers: 0, halo: 0, rays: 0, wings: false, stars: false, crown: null },
  { id: 'blaze', outer: ['#EE3416', '#FF7322'], inner: ['#FF7322', '#FFC24A'], core: '#FFD36A', scale: 0.9, tongues: 1, embers: 3, halo: 0, rays: 0, wings: false, stars: false, crown: null },
  { id: 'scarlet', outer: ['#B8102F', '#FF4436'], inner: ['#FF4436', '#FF9A50'], core: '#FFC88A', scale: 0.95, tongues: 2, embers: 4, halo: 0, rays: 0, wings: false, stars: false, crown: null },
  { id: 'rose', outer: ['#B8135F', '#FF5CA0'], inner: ['#FF5CA0', '#FFA6CC'], core: '#FFE0EE', scale: 1, tongues: 2, embers: 5, halo: 1, rays: 0, wings: false, stars: false, crown: null },
  { id: 'amethyst', outer: ['#5E1FC2', '#B266FF'], inner: ['#B266FF', '#D9B3FF'], core: '#F3E8FF', scale: 1, tongues: 2, embers: 5, halo: 1, rays: 0, wings: false, stars: false, crown: null },
  { id: 'sapphire', outer: ['#1E44D6', '#5C9DFF'], inner: ['#5C9DFF', '#A9D0FF'], core: '#EAF4FF', scale: 0.95, tongues: 2, embers: 6, halo: 1, rays: 8, wings: false, stars: false, crown: null },
  { id: 'glacier', outer: ['#0A7FA0', '#4FE0EE'], inner: ['#4FE0EE', '#B5F6FA'], core: '#F2FFFF', scale: 0.95, tongues: 2, embers: 6, halo: 2, rays: 12, wings: false, stars: false, crown: null },
  { id: 'solar', outer: ['#C26A00', '#FFC531'], inner: ['#FFC531', '#FFE88A'], core: '#FFFDF0', scale: 0.84, tongues: 2, embers: 8, halo: 2, rays: 16, wings: false, stars: false, crown: 'solar' },
  { id: 'phoenix', outer: ['#A0124F', '#FF4F2B', '#FFA030'], inner: ['#FFA030', '#FFD86A'], core: '#FFF6DC', scale: 0.84, tongues: 2, embers: 8, halo: 2, rays: 12, wings: true, stars: false, crown: 'phoenix' },
  { id: 'eternal', outer: ['#5A2EE0', '#2F8BFF', '#29E0D0', '#FFD24A'], inner: ['#B9C8FF', '#FFFFFF'], core: '#FFFFFF', scale: 0.82, tongues: 2, embers: 10, halo: 2, rays: 16, wings: true, stars: true, crown: 'eternal' },
];

/** The flame ranks in order, with the streak value that reaches each one. */
export const FLAME_TIERS: readonly FlameTier[] = LOOKS.map((look, index) => ({
  ...look,
  days: STREAK_FLAME_DAYS[index] ?? Number.POSITIVE_INFINITY,
}));

const FIRST_TIER = FLAME_TIERS[0] as FlameTier;

/** The rank a streak value has reached. Below the first rank it still shows the first look. */
export function flameTierFor(days: number): FlameTier {
  return FLAME_TIERS.findLast((tier) => tier.days <= days) ?? FIRST_TIER;
}

/** The next rank above a streak value, or null at the highest one. */
export function nextFlameTier(days: number): FlameTier | null {
  return FLAME_TIERS.find((tier) => tier.days > days) ?? null;
}
