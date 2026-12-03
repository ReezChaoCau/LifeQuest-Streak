import { insertStreakGift } from '@/data/repositories/streakRepository';
import { dueStreakGifts } from '@/domain/services/streakService';
import type { StreakGift, StreakState } from '@/domain/types';
import { refreshStreakReminders } from '@/game/streak/streakReminders';
import { createId } from '@/lib/id';
import { usePlayerStore } from '@/stores/playerStore';
import { selectStreakView, useStreakStore } from '@/stores/streakStore';

/**
 * Writes a gift row for every milestone the current run reached and has not
 * received. The unique (player, run, milestone) row keeps a retry from paying twice.
 */
export async function grantDueStreakGifts(
  state: StreakState,
  existing: readonly StreakGift[],
  earnedAt: string,
): Promise<StreakGift[]> {
  const runId = state.runId;
  if (!runId) {
    return [];
  }
  const earnedDays = existing.filter((gift) => gift.runId === runId).map((gift) => gift.milestoneDays);
  const created: StreakGift[] = [];
  for (const milestone of dueStreakGifts(state, earnedDays)) {
    const gift: StreakGift = {
      id: createId(),
      playerId: state.playerId,
      runId,
      milestoneDays: milestone.days,
      minRarity: milestone.minRarity,
      gachaRolls: milestone.gachaRolls,
      earnedAt,
      claimedAt: null,
    };
    await insertStreakGift(gift);
    created.push(gift);
  }
  return created;
}

/** Re-plans push reminders from what the streak store holds now. */
export async function syncStreakReminders(): Promise<void> {
  const store = useStreakStore.getState();
  const gold = usePlayerStore.getState().player?.gold ?? 0;
  await refreshStreakReminders(selectStreakView(store, gold), store.reminder);
}
