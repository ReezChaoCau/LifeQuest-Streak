import { create } from 'zustand';

import { defaultStreakReminder, streakView, type StreakView } from '@/domain/services/streakService';
import type { StreakGift, StreakRecovery, StreakReminder, StreakState } from '@/domain/types';

/**
 * The daily streak as loaded from the save. Screens read this store and derive
 * what to show with `selectStreakView`; they never compute streak rules themselves.
 */
interface StreakStoreState {
  state: StreakState | null;
  recoveries: StreakRecovery[];
  gifts: StreakGift[];
  reminder: StreakReminder;
  /** Gifts earned since the reveal screen last showed them. */
  freshGiftIds: string[];
  /** True when the last counting completion rolled X2 Streak. Cleared by the screen. */
  lastGainDoubled: boolean;
  hydrate: (input: {
    state: StreakState;
    recoveries: StreakRecovery[];
    gifts: StreakGift[];
    reminder: StreakReminder;
  }) => void;
  setState: (state: StreakState) => void;
  setRecoveries: (recoveries: StreakRecovery[]) => void;
  addGifts: (gifts: readonly StreakGift[]) => void;
  replaceGift: (gift: StreakGift) => void;
  setReminder: (reminder: StreakReminder) => void;
  setLastGainDoubled: (doubled: boolean) => void;
  clearFreshGifts: () => void;
  reset: () => void;
}

export const useStreakStore = create<StreakStoreState>((set) => ({
  state: null,
  recoveries: [],
  gifts: [],
  reminder: defaultStreakReminder(),
  freshGiftIds: [],
  lastGainDoubled: false,
  hydrate: ({ state, recoveries, gifts, reminder }) => set({ state, recoveries, gifts, reminder }),
  setState: (state) => set({ state }),
  setRecoveries: (recoveries) => set({ recoveries }),
  addGifts: (gifts) =>
    set((current) => ({
      gifts: [...current.gifts, ...gifts],
      freshGiftIds: [...current.freshGiftIds, ...gifts.map((gift) => gift.id)],
    })),
  replaceGift: (gift) =>
    set((current) => ({
      gifts: current.gifts.map((item) => (item.id === gift.id ? gift : item)),
    })),
  setReminder: (reminder) => set({ reminder }),
  setLastGainDoubled: (lastGainDoubled) => set({ lastGainDoubled }),
  clearFreshGifts: () => set({ freshGiftIds: [] }),
  reset: () =>
    set({
      state: null,
      recoveries: [],
      gifts: [],
      reminder: defaultStreakReminder(),
      freshGiftIds: [],
      lastGainDoubled: false,
    }),
}));

/**
 * Current streak, status (safe / at risk / urgent / recoverable), next milestone,
 * and the recovery offer. Pass the player's gold so the gold shield is priced.
 */
export function selectStreakView(store: StreakStoreState, gold: number, now: Date = new Date()): StreakView | null {
  if (!store.state) {
    return null;
  }
  return streakView({
    state: store.state,
    now,
    reminder: store.reminder,
    recoveries: store.recoveries,
    gold,
  });
}

/** Gifts earned and not yet opened by the gacha engine. */
export function selectUnclaimedStreakGifts(store: StreakStoreState): StreakGift[] {
  return store.gifts.filter((gift) => gift.claimedAt === null);
}
