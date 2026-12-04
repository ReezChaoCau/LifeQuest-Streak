import { getPlayer } from '@/data/repositories/playerRepository';
import { getStreakState, listStreakGifts, saveStreakState } from '@/data/repositories/streakRepository';
import { DomainError } from '@/domain/errors';
import { localDateKey } from '@/domain/services/recurrence';
import {
  emptyStreakState,
  recordStreakActivity,
  rollStreakDouble,
  type StreakAdvance,
} from '@/domain/services/streakService';
import { currentStreakDoubleChance } from '@/game/streak/streakModifiers';
import { showRecapForAdvance } from '@/game/streak/streakRecap';
import { grantDueStreakGifts, syncStreakReminders } from '@/game/streak/streakWriter';
import { createId } from '@/lib/id';
import { useStreakStore } from '@/stores/streakStore';

/**
 * Counts `now`'s local day toward the daily streak. Call it after a completion
 * that `countsTowardStreak`. The first counting completion of the day rolls X2
 * Streak; later ones the same day change nothing.
 */
export async function advanceStreak(now: Date, roll: () => number = Math.random): Promise<StreakAdvance> {
  const updatedAt = now.toISOString();
  const player = await getPlayer();
  const doubled = rollStreakDouble(await currentStreakDoubleChance(player.id), roll());
  const store = useStreakStore.getState();
  for (let attempt = 0; attempt < 3; attempt++) {
    const stored = await getStreakState(player.id);
    const advance = recordStreakActivity(stored ?? emptyStreakState(player.id, updatedAt), localDateKey(now), {
      doubled,
      newRunId: createId(),
      updatedAt,
    });
    if (advance.gained === 0) {
      store.setState(advance.state);
      return advance;
    }
    if (!(await saveStreakState(advance.state, stored))) continue;

    store.setState(advance.state);
    store.setLastGainDoubled(advance.doubled);
    showRecapForAdvance(advance);
    const newGifts = await grantDueStreakGifts(advance.state, await listStreakGifts(player.id), updatedAt);
    if (newGifts.length > 0) store.addGifts(newGifts);
    await syncStreakReminders();
    return advance;
  }
  throw new DomainError('streak_changed');
}
