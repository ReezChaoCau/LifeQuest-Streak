import type { ItemRarity } from '@/domain/types';

export interface StreakMilestoneGift {
  /** Streak value that earns the gift. */
  days: number;
  /** The guaranteed item is at least this rarity. */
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
  { days: 7, minRarity: 'uncommon', gachaRolls: 1 },
  { days: 14, minRarity: 'common', gachaRolls: 1 },
  { days: 30, minRarity: 'common', gachaRolls: 2 },
  { days: 45, minRarity: 'rare', gachaRolls: 2 },
  { days: 60, minRarity: 'epic', gachaRolls: 3 },
  { days: 90, minRarity: 'legendary', gachaRolls: 3 },
];
