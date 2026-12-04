import {
  getStreakReminder,
  getStreakState,
  listStreakGifts,
  listStreakRecoveries,
  saveStreakState,
} from '@/data/repositories/streakRepository';
import { listQuestCompletions, listQuests } from '@/data/repositories/questRepository';
import { DomainError } from '@/domain/errors';
import { localDateKey } from '@/domain/services/recurrence';
import {
  countingDays,
  emptyStreakState,
  recordStreakActivity,
  settleStreak,
} from '@/domain/services/streakService';
import type { StreakState } from '@/domain/types';
import { grantDueStreakGifts, syncStreakReminders } from '@/game/streak/streakWriter';
import { createId } from '@/lib/id';
import { nowIso } from '@/lib/time';
import { useStreakStore } from '@/stores/streakStore';

function sameState(left: StreakState | null, right: StreakState): boolean {
  if (!left) {
    return false;
  }
  const { updatedAt: _left, ...leftRest } = left;
  const { updatedAt: _right, ...rightRest } = right;
  return JSON.stringify(leftRest) === JSON.stringify(rightRest);
}

/**
 * Loads the streak at startup. Counting completions the stored streak has not
 * seen (an older save, or a write that failed) are replayed in order with no X2
 * roll. Then a missed day breaks the streak, and the result is saved when it changed.
 */
export async function loadStreak(playerId: string): Promise<void> {
  const now = new Date();
  const updatedAt = nowIso();
  const [stored, recoveries, gifts, reminder, quests, completions] = await Promise.all([
    getStreakState(playerId),
    listStreakRecoveries(playerId),
    listStreakGifts(playerId),
    getStreakReminder(),
    listQuests(),
    listQuestCompletions(),
  ]);

  let state = stored ?? emptyStreakState(playerId, updatedAt);
  const lastActiveOn = state.lastActiveOn;
  const missedDays = countingDays(quests, completions).filter((day) => !lastActiveOn || day > lastActiveOn);
  for (const day of missedDays) {
    state = recordStreakActivity(state, day, { doubled: false, newRunId: createId(), updatedAt }).state;
  }
  state = settleStreak(state, localDateKey(now));
  if (!sameState(stored, state)) {
    state = { ...state, updatedAt };
    if (!(await saveStreakState(state, stored))) {
      const latest = await getStreakState(playerId);
      if (!latest) throw new DomainError('streak_changed');
      state = latest;
    }
  }
  const newGifts = await grantDueStreakGifts(state, gifts, updatedAt);

  const store = useStreakStore.getState();
  store.hydrate({ state, recoveries, gifts, reminder });
  if (newGifts.length > 0) {
    store.addGifts(newGifts);
  }
  await syncStreakReminders();
}
