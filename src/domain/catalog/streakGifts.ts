import type { ItemRarity } from '@/domain/types';

export interface StreakMilestoneGift {
  /** Streak value that earns the gift. */
  days: number;
  /** The guaranteed item is exactly this rarity. */
  minRarity: ItemRarity;
  /** Extra gacha rolls granted with the gift. */
  gachaRolls: number;
}

/**
 * Milestone gifts, earned once per unbroken run. A broken streak starts a new
 * run, so the gifts can be earned again. A recovered streak keeps its run.
 * Keep this table in step with docs/GAME_RULES.md.
 */
export const STREAK_MILESTONE_GIFTS: readonly StreakMilestoneGift[] = [
  { days: 1, minRarity: 'common', gachaRolls: 1 },
  { days: 3, minRarity: 'common', gachaRolls: 1 },
  { days: 7, minRarity: 'common', gachaRolls: 1 },
  { days: 14, minRarity: 'uncommon', gachaRolls: 1 },
  { days: 30, minRarity: 'rare', gachaRolls: 2 },
  { days: 60, minRarity: 'epic', gachaRolls: 3 },
  { days: 90, minRarity: 'legendary', gachaRolls: 3 },
  { days: 100, minRarity: 'legendary', gachaRolls: 3 },
];

export function streakGiftAt(days: number): StreakMilestoneGift | null {
  return STREAK_MILESTONE_GIFTS.find((gift) => gift.days === days)
    ?? (days > 100 && days % 10 === 0 ? { days, minRarity: 'legendary', gachaRolls: 3 } : null);
}

export function streakGiftsThrough(days: number): StreakMilestoneGift[] {
  const gifts = STREAK_MILESTONE_GIFTS.filter((gift) => gift.days <= days);
  for (let mark = 110; mark <= days; mark += 10) gifts.push(streakGiftAt(mark)!);
  return gifts;
}
