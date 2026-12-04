import { create } from 'zustand';

import type { StreakMilestoneGift } from '@/domain/catalog/streakGifts';
import type { AvatarId, StoredClassId } from '@/domain/types';

/** A snapshot of the save at a streak milestone, shown by StreakRecapHost. */
export interface StreakRecap {
  /** The recap milestone that was reached. */
  milestone: number;
  streak: number;
  bestStreak: number;
  /** The day that reached it rolled X2 Streak. */
  doubled: boolean;
  name: string;
  avatarId: AvatarId | null;
  classId: StoredClassId | null;
  level: number;
  experience: number;
  experienceToNext: number;
  achievementsUnlocked: number;
  achievementsTotal: number;
  questsCompleted: number;
  /** The milestone gift earned on this day, if any. */
  gift: StreakMilestoneGift | null;
}

interface StreakRecapState {
  recap: StreakRecap | null;
  show: (recap: StreakRecap) => void;
  close: () => void;
}

/** One recap at a time, shown above every screen. */
export const useStreakRecapStore = create<StreakRecapState>((set) => ({
  recap: null,
  show: (recap) => set({ recap }),
  close: () => set({ recap: null }),
}));
