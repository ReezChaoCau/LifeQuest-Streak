import { PersistenceError } from '@/data/errors';
import { requireUserId, supabase, throwIfError } from '@/data/supabase/client';
import { parsePlayer } from '@/domain/schemas';
import type { Player } from '@/domain/types';

export interface PlayerRow {
  id: string;
  display_name: string;
  gold: number;
  lifetime_gold_earned: number;
  onboarding_completed: boolean;
  created_at: string;
  updated_at: string;
}

export function toPlayer(row: PlayerRow): Player {
  return parsePlayer({
    id: row.id,
    displayName: row.display_name,
    gold: row.gold,
    lifetimeGoldEarned: row.lifetime_gold_earned,
    onboardingCompleted: row.onboarding_completed,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  });
}

export async function findPlayer(): Promise<Player | null> {
  const userId = await requireUserId();
  const { data, error } = await supabase
    .from('players')
    .select(
      'id, display_name, gold, lifetime_gold_earned, onboarding_completed, created_at, updated_at',
    )
    .eq('id', userId)
    .maybeSingle();
  throwIfError(error, 'Could not load the player save.');
  return data ? toPlayer(data as PlayerRow) : null;
}

export async function getPlayer(): Promise<Player> {
  const player = await findPlayer();
  if (!player) {
    throw new PersistenceError('No player save exists.');
  }
  return player;
}

export async function insertPlayer(player: Player): Promise<void> {
  const { error } = await supabase.from('players').insert({
    id: player.id,
    display_name: player.displayName,
    gold: player.gold,
    lifetime_gold_earned: player.lifetimeGoldEarned,
    onboarding_completed: player.onboardingCompleted,
    created_at: player.createdAt,
    updated_at: player.updatedAt,
  });
  throwIfError(error, 'Could not create the player save.');
}

export async function changeGold(goldDelta: number, earnedDelta: number): Promise<Player> {
  const { data, error } = await supabase.rpc('change_gold', {
    p_gold_delta: goldDelta, p_earned_delta: earnedDelta,
  }).single();
  throwIfError(error, 'The wallet could not be updated.');
  return toPlayer(data as PlayerRow);
}

export async function savePlayerName(player: Player): Promise<Player> {
  const { data, error } = await supabase.from('players')
    .update({ display_name: player.displayName, updated_at: player.updatedAt })
    .eq('id', player.id).select().single();
  throwIfError(error, 'The player name could not be updated.');
  return toPlayer(data as PlayerRow);
}
