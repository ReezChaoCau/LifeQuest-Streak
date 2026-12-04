import { streakDoubleChance } from '@/domain/services/streakService';

/**
 * X2 Streak chance from the player's equipped items.
 *
 * Integration point for the Items & Gacha engine (section 1): return the
 * `x2Streak` stat of every equipped item, e.g. `[0.05, 0.08]`. The streak rules
 * sum and cap it (STREAK_DOUBLE_MAX_CHANCE). Until items carry that stat, no item
 * rolls X2, so the streak always gains 1 a day.
 */
export async function equippedStreakDoubleChances(): Promise<number[]> {
  return [];
}

export async function currentStreakDoubleChance(): Promise<number> {
  return streakDoubleChance(await equippedStreakDoubleChances());
}
