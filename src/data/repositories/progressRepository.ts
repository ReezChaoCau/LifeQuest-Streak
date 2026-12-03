import { supabase, throwIfError } from '@/data/supabase/client';
import { achievementStreakSchema, parseUnlockedAchievement } from '@/domain/schemas';
import { toPlayer, type PlayerRow } from '@/data/repositories/playerRepository';
import type { Character, AchievementStreak, UnlockedAchievement } from '@/domain/types';

interface UnlockedRow {
  player_id: string;
  achievement_id: string;
  milestone_id: string;
  unlocked_at: string;
  gold_awarded: number;
  experience_awarded: number;
}

interface StreakRow {
  player_id: string;
  daily_streak: number;
  daily_last_period: string | null;
  weekly_streak: number;
  weekly_last_period: string | null;
}

function toUnlocked(row: UnlockedRow): UnlockedAchievement {
  return parseUnlockedAchievement({
    playerId: row.player_id,
    achievementId: row.achievement_id,
    milestoneId: row.milestone_id,
    unlockedAt: row.unlocked_at,
    goldAwarded: row.gold_awarded,
    experienceAwarded: row.experience_awarded,
  });
}

export async function listUnlockedAchievements(
  playerId: string,
): Promise<UnlockedAchievement[]> {
  const { data, error } = await supabase
    .from('achievement_unlocks')
    .select('player_id, achievement_id, milestone_id, unlocked_at, gold_awarded, experience_awarded')
    .eq('player_id', playerId)
    .order('unlocked_at', { ascending: true })
    .order('milestone_id', { ascending: true });
  throwIfError(error, 'Could not load achievements.');
  return (data ?? []).map((row) => toUnlocked(row as UnlockedRow));
}

export async function claimMilestones(unlocks: UnlockedAchievement[], character: Character, previousUpdate: string) {
  const { data, error } = await supabase.rpc('claim_milestones', {
    p_unlocks: unlocks.map(parseUnlockedAchievement), p_progress: character, p_previous_update: previousUpdate,
  }).single();
  throwIfError(error, 'Could not save milestone rewards.');
  return toPlayer(data as PlayerRow);
}

export async function saveAchievementStreak(streak: AchievementStreak): Promise<void> {
  achievementStreakSchema.parse(streak);
  const { error } = await supabase.from('achievement_streaks').upsert(
    {
      player_id: streak.playerId,
      daily_streak: streak.dailyStreak,
      daily_last_period: streak.dailyLastPeriod,
      weekly_streak: streak.weeklyStreak,
      weekly_last_period: streak.weeklyLastPeriod,
    },
    { onConflict: 'player_id' },
  );
  throwIfError(error, 'Could not save achievement streak.');
}

export async function getAchievementStreak(playerId: string): Promise<AchievementStreak | null> {
  const { data, error } = await supabase
    .from('achievement_streaks')
    .select('player_id, daily_streak, daily_last_period, weekly_streak, weekly_last_period')
    .eq('player_id', playerId)
    .maybeSingle();
  throwIfError(error, 'Could not load achievement streak.');
  if (!data) {
    return null;
  }
  const row = data as StreakRow;
  return achievementStreakSchema.parse({
    playerId: row.player_id,
    dailyStreak: row.daily_streak,
    dailyLastPeriod: row.daily_last_period,
    weeklyStreak: row.weekly_streak,
    weeklyLastPeriod: row.weekly_last_period,
  });
}
