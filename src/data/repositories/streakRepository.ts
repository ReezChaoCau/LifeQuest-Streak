import { z } from 'zod';

import { toPlayer, type PlayerRow } from '@/data/repositories/playerRepository';
import { getSetting } from '@/data/repositories/settingsRepository';
import { requireUserId, supabase, throwIfError } from '@/data/supabase/client';
import { DomainError } from '@/domain/errors';
import {
  gachaResultSchema,
  parseStreakGift,
  parseStreakRecovery,
  parseStreakState,
  streakReminderSchema,
} from '@/domain/schemas';
import { defaultStreakReminder } from '@/domain/services/streakService';
import type { StreakGift, StreakRecovery, StreakReminder, StreakState } from '@/domain/types';

interface StreakStateRow {
  player_id: string;
  current_streak: number;
  best_streak: number;
  last_active_on: string | null;
  run_id: string | null;
  broken_streak: number;
  broken_run_id: string | null;
  missed_on: string | null;
  updated_at: string;
}

interface StreakRecoveryRow {
  id: string;
  player_id: string;
  missed_on: string;
  method: string;
  challenge_id: string | null;
  status: string;
  restored_streak: number;
  gold_spent: number;
  created_at: string;
  completed_at: string | null;
}

interface StreakGiftRow {
  id: string;
  player_id: string;
  run_id: string;
  milestone_days: number;
  min_rarity: string;
  gacha_rolls: number;
  earned_at: string;
  claimed_at: string | null;
}

const STATE_COLUMNS =
  'player_id, current_streak, best_streak, last_active_on, run_id, broken_streak, broken_run_id, missed_on, updated_at';
const RECOVERY_COLUMNS =
  'id, player_id, missed_on, method, challenge_id, status, restored_streak, gold_spent, created_at, completed_at';
const GIFT_COLUMNS = 'id, player_id, run_id, milestone_days, min_rarity, gacha_rolls, earned_at, claimed_at';

const REMINDER_ENABLED_KEY = 'streak.reminderEnabled';
const REMINDER_TIME_KEY = 'streak.reminderTime';

function toState(row: StreakStateRow): StreakState {
  return parseStreakState({
    playerId: row.player_id,
    currentStreak: row.current_streak,
    bestStreak: row.best_streak,
    lastActiveOn: row.last_active_on,
    runId: row.run_id,
    brokenStreak: row.broken_streak,
    brokenRunId: row.broken_run_id,
    missedOn: row.missed_on,
    updatedAt: row.updated_at,
  });
}

function toRecovery(row: StreakRecoveryRow): StreakRecovery {
  return parseStreakRecovery({
    id: row.id,
    playerId: row.player_id,
    missedOn: row.missed_on,
    method: row.method,
    challengeId: row.challenge_id,
    status: row.status,
    restoredStreak: row.restored_streak,
    goldSpent: row.gold_spent,
    createdAt: row.created_at,
    completedAt: row.completed_at,
  });
}

function toGift(row: StreakGiftRow): StreakGift {
  return parseStreakGift({
    id: row.id,
    playerId: row.player_id,
    runId: row.run_id,
    milestoneDays: row.milestone_days,
    minRarity: row.min_rarity,
    gachaRolls: row.gacha_rolls,
    earnedAt: row.earned_at,
    claimedAt: row.claimed_at,
  });
}

export async function getStreakState(playerId: string): Promise<StreakState | null> {
  const { data, error } = await supabase
    .from('streak_states')
    .select(STATE_COLUMNS)
    .eq('player_id', playerId)
    .maybeSingle();
  throwIfError(error, 'Could not load the streak.');
  return data ? toState(data as StreakStateRow) : null;
}

function stateRow(state: StreakState): StreakStateRow {
  parseStreakState(state);
  return {
    player_id: state.playerId,
    current_streak: state.currentStreak,
    best_streak: state.bestStreak,
    last_active_on: state.lastActiveOn,
    run_id: state.runId,
    broken_streak: state.brokenStreak,
    broken_run_id: state.brokenRunId,
    missed_on: state.missedOn,
    updated_at: state.updatedAt,
  };
}

export async function saveStreakState(state: StreakState, before: StreakState | null): Promise<boolean> {
  const values = stateRow(state);
  const table = supabase.from('streak_states');
  const write = before
    ? table.update(values).eq('player_id', state.playerId).eq('updated_at', before.updatedAt)
    : table.upsert(values, { onConflict: 'player_id', ignoreDuplicates: true });
  const { data, error } = await write.select('player_id');
  throwIfError(error, 'Could not save the streak.');
  return Boolean(data?.length);
}

export async function listStreakRecoveries(playerId: string): Promise<StreakRecovery[]> {
  const { data, error } = await supabase
    .from('streak_recoveries')
    .select(RECOVERY_COLUMNS)
    .eq('player_id', playerId)
    .order('created_at', { ascending: true });
  throwIfError(error, 'Could not load streak recoveries.');
  return (data ?? []).map((row) => toRecovery(row as StreakRecoveryRow));
}

function recoveryRow(recovery: StreakRecovery): StreakRecoveryRow {
  parseStreakRecovery(recovery);
  return {
    id: recovery.id,
    player_id: recovery.playerId,
    missed_on: recovery.missedOn,
    method: recovery.method,
    challenge_id: recovery.challengeId,
    status: recovery.status,
    restored_streak: recovery.restoredStreak,
    gold_spent: recovery.goldSpent,
    created_at: recovery.createdAt,
    completed_at: recovery.completedAt,
  };
}

export async function saveStreakRecovery(recovery: StreakRecovery): Promise<void> {
  const { error } = await supabase.from('streak_recoveries').upsert(recoveryRow(recovery), { onConflict: 'id' });
  throwIfError(error, 'Could not save the streak recovery.');
}

export async function commitStreakRecovery(state: StreakState, recovery: StreakRecovery, previous: StreakState) {
  const { data, error } = await supabase.rpc('commit_streak_recovery', {
    p_state: stateRow(state), p_recovery: recoveryRow(recovery), p_previous_state: stateRow(previous),
  }).single();
  if (error?.message === 'not_enough_gold' || error?.message === 'streak_not_recoverable' || error?.code === '23505') {
    throw new DomainError(error.code === '23505' ? 'streak_not_recoverable' : error.message);
  }
  throwIfError(error, 'Could not complete streak recovery.');
  return toPlayer(data as PlayerRow);
}

export async function deleteStreakRecovery(id: string): Promise<void> {
  const { error } = await supabase.from('streak_recoveries').delete().eq('id', id);
  throwIfError(error, 'Could not remove the streak recovery.');
}

export async function listStreakGifts(playerId: string): Promise<StreakGift[]> {
  const { data, error } = await supabase
    .from('streak_gifts')
    .select(GIFT_COLUMNS)
    .eq('player_id', playerId)
    .order('earned_at', { ascending: true })
    .order('milestone_days', { ascending: true });
  throwIfError(error, 'Could not load streak gifts.');
  return (data ?? []).map((row) => toGift(row as StreakGiftRow));
}

export async function insertStreakGift(gift: StreakGift): Promise<void> {
  parseStreakGift(gift);
  const { error } = await supabase.from('streak_gifts').insert({
    id: gift.id,
    player_id: gift.playerId,
    run_id: gift.runId,
    milestone_days: gift.milestoneDays,
    min_rarity: gift.minRarity,
    gacha_rolls: gift.gachaRolls,
    earned_at: gift.earnedAt,
    claimed_at: gift.claimedAt,
  });
  throwIfError(error, 'Could not save the streak gift.');
}

const giftResultSchema = gachaResultSchema.and(z.object({
  claimedAt: z.iso.datetime({ offset: true }),
  bonusDraws: z.number().int().nonnegative(),
}));

export async function openStreakGift(id: string) {
  const { data, error } = await supabase.rpc('open_streak_gift', { p_gift_id: id });
  throwIfError(error, 'Could not claim the streak gift.');
  return giftResultSchema.parse(data);
}

export async function getStreakReminder(): Promise<StreakReminder> {
  const fallback = defaultStreakReminder();
  const [enabled, time] = await Promise.all([getSetting(REMINDER_ENABLED_KEY), getSetting(REMINDER_TIME_KEY)]);
  const parsed = streakReminderSchema.safeParse({
    enabled: enabled === null ? fallback.enabled : enabled === 'true',
    time: time ?? fallback.time,
  });
  return parsed.success ? parsed.data : fallback;
}

export async function saveStreakReminder(reminder: StreakReminder): Promise<void> {
  const parsed = streakReminderSchema.parse(reminder);
  const playerId = await requireUserId();
  const { error } = await supabase.from('settings').upsert([
    { player_id: playerId, key: REMINDER_ENABLED_KEY, value: String(parsed.enabled) },
    { player_id: playerId, key: REMINDER_TIME_KEY, value: parsed.time },
  ], { onConflict: 'player_id,key' });
  throwIfError(error, 'Could not save the streak reminder.');
}
