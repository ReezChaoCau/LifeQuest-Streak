import { getPlayer, savePlayer } from '@/data/repositories/playerRepository';
import {
  deleteStreakRecovery,
  getStreakState,
  listStreakGifts,
  listStreakRecoveries,
  saveStreakRecovery,
  saveStreakState,
} from '@/data/repositories/streakRepository';
import { DomainError } from '@/domain/errors';
import { localDateKey } from '@/domain/services/recurrence';
import {
  applyStreakRecovery,
  assertRecoveryMethod,
  emptyStreakState,
  fitnessChallengeFor,
  streakRecoveryOffer,
} from '@/domain/services/streakService';
import type { Player, StreakRecovery, StreakRecoveryMethod, StreakState } from '@/domain/types';
import { grantDueStreakGifts, syncStreakReminders } from '@/game/streak/streakWriter';
import { createId } from '@/lib/id';
import { nowIso } from '@/lib/time';
import { usePlayerStore } from '@/stores/playerStore';
import { useStreakStore } from '@/stores/streakStore';

interface RecoveryContext {
  player: Player;
  state: StreakState;
  recoveries: StreakRecovery[];
  today: string;
  at: string;
}

async function loadContext(): Promise<RecoveryContext> {
  const at = nowIso();
  const player = await getPlayer();
  const [stored, recoveries] = await Promise.all([getStreakState(player.id), listStreakRecoveries(player.id)]);
  return {
    player,
    state: stored ?? emptyStreakState(player.id, at),
    recoveries,
    today: localDateKey(new Date()),
    at,
  };
}

async function finishRecovery(
  context: RecoveryContext,
  recovery: StreakRecovery,
  goldCost: number,
): Promise<StreakRecovery> {
  const restored = applyStreakRecovery(context.state, context.today, context.at);
  const completed: StreakRecovery = {
    ...recovery,
    status: 'completed',
    restoredStreak: restored.currentStreak,
    goldSpent: goldCost,
    completedAt: context.at,
  };

  let player = context.player;
  if (goldCost > 0) {
    player = { ...player, gold: player.gold - goldCost, updatedAt: context.at };
    await savePlayer(player);
  }
  await saveStreakRecovery(completed);
  await saveStreakState(restored);
  const newGifts = await grantDueStreakGifts(restored, await listStreakGifts(player.id), context.at);

  const store = useStreakStore.getState();
  store.setState(restored);
  store.setRecoveries([...context.recoveries.filter((item) => item.id !== completed.id), completed]);
  if (newGifts.length > 0) {
    store.addGifts(newGifts);
  }
  const character = usePlayerStore.getState().character;
  if (goldCost > 0 && character) {
    usePlayerStore.getState().setProfile(player, character);
  }
  await syncStreakReminders();
  return completed;
}

/**
 * Starts a recovery of the missed day with one method.
 *
 * - `fitness`: returns a pending recovery with a fitness challenge. The screen
 *   shows the challenge, then calls `completeFitnessRecovery`.
 * - `ad`: the screen plays the mock ad first (demo only), then calls this. Completes at once.
 * - `shield_gold`: spends STREAK_SHIELD_GOLD_COST gold. Completes at once.
 * - `shield_purchase`: real-money shield, mocked for the demo: nothing is charged. Completes at once.
 *
 * Choosing another method replaces a fitness challenge still pending for the same day.
 */
export async function startStreakRecovery(method: StreakRecoveryMethod): Promise<StreakRecovery> {
  const context = await loadContext();
  const offer = streakRecoveryOffer(context.state, context.today, context.recoveries, context.player.gold);
  const { goldCost } = assertRecoveryMethod(offer, method);
  const missedOn = offer?.missedOn ?? '';
  const pending = context.recoveries.filter((item) => item.status === 'pending' && item.missedOn === missedOn);

  if (method === 'fitness') {
    const open = pending.find((item) => item.method === 'fitness');
    if (open) {
      return open;
    }
  }
  for (const item of pending) {
    await deleteStreakRecovery(item.id);
  }
  const remaining = context.recoveries.filter((item) => !pending.includes(item));
  const attempt = context.recoveries.filter((item) => item.missedOn === missedOn).length;
  const recovery: StreakRecovery = {
    id: createId(),
    playerId: context.player.id,
    missedOn,
    method,
    challengeId: method === 'fitness' ? fitnessChallengeFor(missedOn, attempt) : null,
    status: 'pending',
    restoredStreak: 0,
    goldSpent: 0,
    createdAt: context.at,
    completedAt: null,
  };

  if (method === 'fitness') {
    await saveStreakRecovery(recovery);
    useStreakStore.getState().setRecoveries([...remaining, recovery]);
    return recovery;
  }
  return finishRecovery({ ...context, recoveries: remaining }, recovery, goldCost);
}

/** The player confirms the fitness challenge is done. Rechecks the window and the monthly limits. */
export async function completeFitnessRecovery(recoveryId: string): Promise<StreakRecovery> {
  const context = await loadContext();
  const recovery = context.recoveries.find((item) => item.id === recoveryId);
  if (!recovery || recovery.status !== 'pending' || recovery.method !== 'fitness') {
    throw new DomainError('not_found');
  }
  const offer = streakRecoveryOffer(context.state, context.today, context.recoveries, context.player.gold);
  assertRecoveryMethod(offer, 'fitness');
  if (offer?.missedOn !== recovery.missedOn) {
    throw new DomainError('streak_not_recoverable');
  }
  return finishRecovery(context, recovery, 0);
}

/** Drops a fitness challenge the player no longer wants. */
export async function cancelStreakRecovery(recoveryId: string): Promise<void> {
  const store = useStreakStore.getState();
  const recovery = store.recoveries.find((item) => item.id === recoveryId);
  if (!recovery || recovery.status !== 'pending') {
    throw new DomainError('not_found');
  }
  await deleteStreakRecovery(recoveryId);
  store.setRecoveries(store.recoveries.filter((item) => item.id !== recoveryId));
}
