import { STREAK_MILESTONE_GIFTS } from '@/domain/catalog/streakGifts';
import { milestoneTotals } from '@/domain/services/achievementService';
import { experienceToAdvance } from '@/domain/services/levelService';
import { streakRecapMilestone, type StreakAdvance } from '@/domain/services/streakService';
import type { StreakState } from '@/domain/types';
import { usePlayerStore } from '@/stores/playerStore';
import { useProgressStore } from '@/stores/progressStore';
import { useQuestStore } from '@/stores/questStore';
import { useStreakRecapStore, type StreakRecap } from '@/stores/streakRecapStore';

/**
 * Builds the recap from the stores. Call it after the quest, achievement, and
 * streak writes have updated them. Returns null before a character exists.
 */
export function buildStreakRecap(state: StreakState, milestone: number, doubled: boolean): StreakRecap | null {
  const character = usePlayerStore.getState().character;
  if (!character) return null;
  const achievements = milestoneTotals(useProgressStore.getState().unlocked);
  return {
    milestone,
    streak: state.currentStreak,
    bestStreak: state.bestStreak,
    doubled,
    name: character.name,
    avatarId: character.avatarId,
    classId: character.classId,
    level: character.level,
    experience: character.experience,
    experienceToNext: experienceToAdvance(character.level),
    achievementsUnlocked: achievements.unlockedCount,
    achievementsTotal: achievements.totalCount,
    questsCompleted: useQuestStore.getState().completions.length,
    gift: STREAK_MILESTONE_GIFTS.find((gift) => gift.days === milestone) ?? null,
  };
}

/** Opens the recap when this gain reached a recap milestone. */
export function showRecapForAdvance(advance: StreakAdvance): void {
  if (advance.gained === 0) return;
  const milestone = streakRecapMilestone(advance.state.currentStreak - advance.gained, advance.state.currentStreak);
  if (milestone === null) return;
  const recap = buildStreakRecap(advance.state, milestone, advance.doubled);
  if (recap) useStreakRecapStore.getState().show(recap);
}
